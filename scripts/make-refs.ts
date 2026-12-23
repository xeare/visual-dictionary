/**
 * Brings refs/ in line with the built page: draws the image of every new or changed word, removes
 * images of words that are gone, and rewrites index.md. Pass --all to redraw everything.
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { categories } from '../src/words/categories';
import { openPage } from './open-page';
import { fingerprints, manifestFile, refs, savedFingerprints } from './reference-files';

await mkdir(refs, { recursive: true });
const current = await fingerprints();
const saved = process.argv.includes('--all') ? {} : await savedFingerprints();
const imageOf = (id: string) => new URL(`${id}.png`, refs);
const stale = Object.keys(current).filter((id) => saved[id] !== current[id] || !existsSync(imageOf(id)));

const { page, problems, close } = await openPage();
try {
  const words = await page.evaluate(() =>
    window.visualDictionary.words.map(({ id, name, summary, ask, category }) => ({
      id,
      name,
      summary,
      ask,
      category,
    })),
  );
  for (const id of stale) {
    const png = await page.evaluate(async (wanted) => {
      const { words, drawReferenceSheet } = window.visualDictionary;
      const word = words.find((candidate) => candidate.id === wanted);
      if (!word)
        throw new Error(
          `"${wanted}" is not in the built page. Run "npm run build", not just "npm run refs".`,
        );
      return (await drawReferenceSheet(word)).toDataURL('image/png').split(',')[1]!;
    }, id);
    await writeFile(imageOf(id), Buffer.from(png, 'base64'));
    console.log(`drew refs/${id}.png`);
  }
  if (problems.length) throw new Error(`The page reported problems:\n${problems.join('\n')}`);

  for (const file of await readdir(refs)) {
    if (!file.endsWith('.png') || file.slice(0, -4) in current) continue;
    try {
      await rm(new URL(file, refs));
      console.log(`removed refs/${file}`);
    } catch (error) {
      console.warn(`refs/${file} is no longer used but could not be deleted: ${String(error)}`);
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
  console.log(`${words.length} words, ${stale.length} images drawn`);
} finally {
  await close();
}
