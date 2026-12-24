/**
 * Brings refs/ and cards/ in line with the built page: draws the images of every new or changed
 * word, removes images of words that are gone, and rewrites index.md. Pass --all to redraw everything.
 *
 * Browsers and graphics cards draw the same thing slightly differently. So an image that was redrawn
 * for any reason but a change to its own word is saved only if it looks different. After a subtle
 * change to the drawing code itself, pass --fresh to redraw and save everything.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import type { Page } from 'playwright-core';
import { categories } from '../src/words/categories';
import { openPages } from './open-page';
import { cards, fingerprints, manifestFile, refs, savedFingerprints } from './reference-files';
import { looksTheSame } from './same-look';

await mkdir(refs, { recursive: true });
await mkdir(cards, { recursive: true });
const current = await fingerprints();
const saved = await savedFingerprints();
const saveAll = process.argv.includes('--fresh');
const redrawAll = saveAll || process.argv.includes('--all') || saved.engine !== current.engine;
const ids = Object.keys(current.words);
const hasChanged = (id: string) => saved.words[id] !== current.words[id];
const imageOf = (id: string) => new URL(`${id}.png`, refs);
const cardOf = (id: string) => new URL(`${id}.webp`, cards);
const toDraw = (fileOf: (id: string) => URL) =>
  ids.filter((id) => redrawAll || hasChanged(id) || !existsSync(fileOf(id)));
const stale = toDraw(imageOf);
const staleCards = toDraw(cardOf);

/** Compares inside the page, which can already read both kinds of image. */
const lookTheSame = (page: Page, kind: 'png' | 'webp', before: string, after: string) =>
  page.evaluate<boolean>(`(async () => {
    const pixels = [];
    for (const data of ${JSON.stringify([before, after])}) {
      const image = new Image();
      image.src = 'data:image/${kind};base64,' + data;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const c = canvas.getContext('2d', { willReadFrequently: true });
      c.drawImage(image, 0, 0);
      pixels.push(c.getImageData(0, 0, canvas.width, canvas.height));
    }
    return (${looksTheSame.toString()})(pixels[0], pixels[1]);
  })()`);

const pages = await openPages(Math.max(stale.length, staleCards.length));
try {
  const words = await pages.use(({ page }) =>
    page.evaluate(() =>
      window.visualDictionary.words.map(({ id, name, summary, ask, category }) => ({
        id,
        name,
        summary,
        ask,
        category,
      })),
    ),
  );
  let kept = 0;
  const save = async (page: Page, id: string, file: URL, kind: 'png' | 'webp', drawn: string) => {
    if (!saveAll && !hasChanged(id) && existsSync(file)) {
      if (await lookTheSame(page, kind, await readFile(file, 'base64'), drawn)) return void kept++;
    }
    await writeFile(file, Buffer.from(drawn, 'base64'));
    if (kind === 'png') console.log(`drew refs/${id}.png`);
  };
  const drawImage = (id: string) =>
    pages.use(async ({ page }) => {
      const png = await page.evaluate(async (wanted) => {
        const { words, drawReferenceSheet } = window.visualDictionary;
        const word = words.find((candidate) => candidate.id === wanted);
        if (!word)
          throw new Error(
            `"${wanted}" is not in the built page. Run "npm run build", not just "npm run refs".`,
          );
        return (await drawReferenceSheet(word)).toDataURL('image/png').split(',')[1]!;
      }, id);
      await save(page, id, imageOf(id), 'png', png);
    });
  const drawCard = (id: string) =>
    pages.use(async ({ page }) => {
      const webp = await page.evaluate((wanted) => {
        const { words, drawPicture } = window.visualDictionary;
        const word = words.find((candidate) => candidate.id === wanted);
        if (!word) throw new Error(`"${wanted}" is not in the built page. Run "npm run build".`);
        const canvas = document.createElement('canvas');
        [canvas.width, canvas.height] = [640, 480];
        drawPicture(canvas, word, { time: word.picture.still, asCard: true });
        return canvas.toDataURL('image/webp', 0.82).split(',')[1]!;
      }, id);
      await save(page, id, cardOf(id), 'webp', webp);
    });
  await Promise.all([...stale.map(drawImage), ...staleCards.map(drawCard)]);
  const problems = pages.problems();
  if (problems.length) throw new Error(`The page reported problems:\n${problems.join('\n')}`);

  for (const [folder, name, ending] of [
    [refs, 'refs', '.png'],
    [cards, 'cards', '.webp'],
  ] as const) {
    for (const file of await readdir(folder)) {
      if (!file.endsWith(ending) || file.slice(0, -ending.length) in current.words) continue;
      try {
        await rm(new URL(file, folder));
        console.log(`removed ${name}/${file}`);
      } catch (error) {
        console.warn(`${name}/${file} is no longer used but could not be deleted: ${String(error)}`);
      }
    }
  }

  const sections = categories.map(({ id, name }) => {
    const lines = words
      .filter((word) => word.category === id)
      .map(
        (word) =>
          `- **${word.name}** ([image](${word.id}.png)): ${word.summary}. Ask for it like this: "${word.ask}"`,
      );
    return `## ${name}\n\n${lines.join('\n')}\n`;
  });
  const intro =
    '# Visual dictionary\n\nEach image shows the same thing without and with the term. For anything that moves, the numbered frames run left to right in time.\n';
  await writeFile(new URL('index.md', refs), [intro, ...sections].join('\n'));
  await writeFile(manifestFile, `${JSON.stringify(current, null, 2)}\n`);
  console.log(
    `${words.length} words, ${stale.length} reference images and ${staleCards.length} card images drawn, ${kept} of them kept as they were because they look the same`,
  );
} finally {
  await pages.close();
}
