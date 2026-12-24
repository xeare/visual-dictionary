/**
 * Brings refs/ and cards/ in line with the built page: draws the images of every new or changed
 * word, removes images of words that are gone, and rewrites index.md. Pass --all to redraw everything.
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { categories } from '../src/words/categories';
import { openPages } from './open-page';
import { cards, fingerprints, manifestFile, refs, savedFingerprints } from './reference-files';

await mkdir(refs, { recursive: true });
await mkdir(cards, { recursive: true });
const current = await fingerprints();
const saved = process.argv.includes('--all') ? {} : await savedFingerprints();
const imageOf = (id: string) => new URL(`${id}.png`, refs);
const cardOf = (id: string) => new URL(`${id}.webp`, cards);
const missingOrChanged = (fileOf: (id: string) => URL) =>
  Object.keys(current).filter((id) => saved[id] !== current[id] || !existsSync(fileOf(id)));
const stale = missingOrChanged(imageOf);
const staleCards = missingOrChanged(cardOf);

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
  const drawImage = async (id: string) => {
    const png = await pages.use(({ page }) =>
      page.evaluate(async (wanted) => {
        const { words, drawReferenceSheet } = window.visualDictionary;
        const word = words.find((candidate) => candidate.id === wanted);
        if (!word)
          throw new Error(
            `"${wanted}" is not in the built page. Run "npm run build", not just "npm run refs".`,
          );
        return (await drawReferenceSheet(word)).toDataURL('image/png').split(',')[1]!;
      }, id),
    );
    await writeFile(imageOf(id), Buffer.from(png, 'base64'));
    console.log(`drew refs/${id}.png`);
  };
  const drawCard = async (id: string) => {
    const webp = await pages.use(({ page }) =>
      page.evaluate((wanted) => {
        const { words, drawPicture } = window.visualDictionary;
        const word = words.find((candidate) => candidate.id === wanted);
        if (!word) throw new Error(`"${wanted}" is not in the built page. Run "npm run build".`);
        const canvas = document.createElement('canvas');
        [canvas.width, canvas.height] = [640, 480];
        drawPicture(canvas, word, { time: word.picture.still, asCard: true });
        return canvas.toDataURL('image/webp', 0.82).split(',')[1]!;
      }, id),
    );
    await writeFile(cardOf(id), Buffer.from(webp, 'base64'));
  };
  await Promise.all([...stale.map(drawImage), ...staleCards.map(drawCard)]);
  const problems = pages.problems();
  if (problems.length) throw new Error(`The page reported problems:\n${problems.join('\n')}`);

  for (const [folder, name, ending] of [
    [refs, 'refs', '.png'],
    [cards, 'cards', '.webp'],
  ] as const) {
    for (const file of await readdir(folder)) {
      if (!file.endsWith(ending) || file.slice(0, -ending.length) in current) continue;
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
    `${words.length} words, ${stale.length} reference images and ${staleCards.length} card images drawn`,
  );
} finally {
  await pages.close();
}
