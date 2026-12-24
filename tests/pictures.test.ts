import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { openPages } from '../scripts/open-page';
import { sourcesOf } from '../scripts/reference-files';
import { words } from '../src/dictionary/dictionary';

// Draws with the built index.html, like page.test.ts.
let pages: Awaited<ReturnType<typeof openPages>>;
beforeAll(async () => {
  pages = await openPages();
}, 60_000);
afterAll(() => pages?.close());

// Each test has a page to itself, so several can draw at once.
describe.concurrent('pictures', () => {
  it.each(words.map(({ id }) => id))('%s draws, and "with" is visibly different', async (id) => {
    const { spread, changed, reported } = await pages.use(async ({ page, problems }) => {
      const before = problems.length;
      const seen = await page.evaluate((wanted) => {
        const { words, drawPicture } = window.visualDictionary;
        const word = words.find((candidate) => candidate.id === wanted)!;
        const pixels = (on: boolean, time: number) => {
          const canvas = document.createElement('canvas');
          [canvas.width, canvas.height] = [240, 180];
          drawPicture(canvas, word, { time, on });
          return canvas.getContext('2d')!.getImageData(0, 0, 240, 180).data;
        };
        const times = word.picture.frames ?? [word.picture.still];
        let most = 0;
        for (const time of times) {
          const [without, withIt] = [pixels(false, time), pixels(true, time)];
          // A strong change in one spot counts, and so does a slight one across a large part (banding).
          let [different, slightly] = [0, 0];
          for (let i = 0; i < withIt.length; i += 4) {
            const gap = [0, 1, 2].reduce((sum, c) => sum + Math.abs(withIt[i + c]! - without[i + c]!), 0);
            if (gap > 36) different++;
            if (gap > 10) slightly++;
          }
          const all = withIt.length / 4;
          most = Math.max(most, different / all, slightly / all > 0.25 ? slightly / all : 0);
        }
        const shown = pixels(true, word.picture.still);
        return { spread: new Set(shown).size, changed: most };
      }, id);
      return { ...seen, reported: problems.slice(before) };
    });
    expect(reported).toEqual([]);
    expect(spread, 'the picture is blank').toBeGreaterThan(4);
    expect(changed, 'with and without look the same').toBeGreaterThan(0.01);
  });
});

describe('what a picture is made from', () => {
  it('includes helpers of helpers, but not helpers it never uses', async () => {
    const sources = await sourcesOf('src/words/attacks/combo-chain.ts');
    expect(sources).toContain('src/pictures/fight.ts');
    expect(sources).toContain('src/pictures/figure.ts');
    expect(sources).not.toContain('src/pictures/material-ball.ts');
  });

  it('includes everything that draws, whatever the kind of picture', async () => {
    const sources = await sourcesOf('src/pictures/reference-sheet.ts');
    for (const file of ['draw', 'pen', 'stage', 'painting', 'effects', 'world'])
      expect(sources).toContain(`src/pictures/${file}.ts`);
  });
});
