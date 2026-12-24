import { existsSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { openPage } from '../scripts/open-page';
import { cards, fingerprints, refs, savedFingerprints } from '../scripts/reference-files';
import { words } from '../src/dictionary/dictionary';

// Everything here runs the built index.html, so run "npm run build" first ("npm run check" does).
let opened: Awaited<ReturnType<typeof openPage>>;
beforeAll(async () => {
  opened = await openPage();
}, 60_000);
afterAll(() => opened?.close());

it('was built from the current words', async () => {
  const built = await opened.page.evaluate(() => window.visualDictionary.words.map(({ id }) => id));
  expect(built).toEqual(words.map(({ id }) => id));
});

it('has an up-to-date agent image for every word', async () => {
  expect(await savedFingerprints()).toEqual(await fingerprints());
  expect(words.filter(({ id }) => !existsSync(new URL(`${id}.png`, refs))).map(({ id }) => id)).toEqual([]);
});

it('has a card image for every word', async () => {
  expect(words.filter(({ id }) => !existsSync(new URL(`${id}.webp`, cards))).map(({ id }) => id)).toEqual([]);
  const broken = await opened.page.evaluate(async () => {
    const loads = window.visualDictionary.words.map(async ({ id }) => {
      const image = new Image();
      image.src = `cards/${id}.webp`;
      await image.decode().catch(() => {});
      return image.naturalWidth ? [] : [id];
    });
    return (await Promise.all(loads)).flat();
  });
  expect(broken).toEqual([]);
});

describe('using it', () => {
  const card = (id: string) => opened.page.locator(`[data-testid=gallery] [data-word="${id}"]`);
  const pick = (id: string) => card(id).locator('button[aria-pressed]').click();
  const picked = () =>
    opened.page.locator('[data-testid=gallery] button[aria-pressed=true][aria-label*=":"]').count();
  const title = () => opened.page.locator('article h2').textContent();
  // Windows hands text back with its own line endings.
  const clipboard = async () =>
    (await opened.page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n');

  beforeEach(async () => {
    await opened.page.evaluate(() => localStorage.clear());
    await opened.page.reload();
    await card('cel-shading').waitFor();
  });

  it('selects one picture at a time, and clears it on a second click', async () => {
    await pick('bloom');
    expect([await title(), await picked()]).toEqual(['Bloom', 1]);
    await pick('trail');
    expect([await title(), await picked()]).toEqual(['Trail', 1]);
    await pick('trail');
    expect([await opened.page.locator('article').count(), await picked()]).toEqual([0, 0]);
  });

  it('copies the request with the path of an image that exists', async () => {
    await card('overshoot').hover();
    await card('overshoot').getByRole('button', { name: 'Copy Overshoot' }).click();
    const [ask, image] = (await clipboard()).split('\nReference image: ');
    expect(ask).toBe(words.find(({ id }) => id === 'overshoot')!.ask);
    expect(existsSync(image!)).toBe(true);
  });

  it('copies the text with or without the image path', async () => {
    const { page } = opened;
    const { ask, id } = words[0]!;
    await page.getByRole('button', { name: 'Copy text', exact: true }).click();
    await expect.poll(clipboard).toBe(ask);
    await page.getByRole('button', { name: 'Copy with image', exact: true }).click();
    await expect.poll(clipboard).toContain(`${ask}\nReference image: `);
    expect(await clipboard()).toContain(`${id}.png`);
  });

  it('copies the image itself', async () => {
    await opened.page.getByRole('button', { name: 'Copy image' }).click();
    await opened.page.getByRole('button', { name: 'Copied' }).waitFor();
    const types = await opened.page.evaluate(async () => (await navigator.clipboard.read())[0]!.types);
    expect(types).toContain('image/png');
  });

  const tray = () => opened.page.getByRole('region', { name: 'Picked words' });
  const add = async (id: string, name: string) => {
    await card(id).hover();
    await card(id)
      .getByRole('button', { name: `Add ${name} to picked words` })
      .click();
  };

  it('combines picked cards into one request, and remembers them', async () => {
    const { page } = opened;
    expect(await tray().count()).toBe(0);
    await add('overshoot', 'Overshoot');
    await add('bloom', 'Bloom');
    expect(await title(), 'picking a card does not select it').not.toBe('Bloom');
    await page.reload();
    await tray().getByRole('button', { name: 'Copy all 2' }).click();
    const ask = (id: string) => words.find((word) => word.id === id)!.ask;
    await expect.poll(clipboard).toContain(`1. ${ask('overshoot')}\nReference image: `);
    expect(await clipboard()).toContain(`2. ${ask('bloom')}\nReference image: `);
    await tray().getByRole('button', { name: 'Remove Overshoot' }).click();
    expect(await tray().getByRole('listitem').allTextContents()).toEqual(['Bloom']);
    await tray().getByRole('button', { name: 'Clear' }).click();
    expect(await tray().count()).toBe(0);
  });

  it('adds a starter set to what is picked, and takes it out again', async () => {
    const { page } = opened;
    const set = page.getByRole('button', { name: 'Anime action' });
    await add('bloom', 'Bloom');
    await set.click();
    expect(await tray().getByRole('listitem').allTextContents()).toEqual([
      'Bloom',
      'Cel shading',
      'Speed lines',
      'Smear frame',
      'Impact frame',
      'Hit stop',
    ]);
    await set.click();
    expect(await tray().getByRole('listitem').allTextContents()).toEqual(['Bloom']);
  });

  it('keeps words that another chosen set still needs', async () => {
    const set = (name: string) => opened.page.getByRole('button', { name });
    await set('Cozy farm game').click();
    const farm = await tray().getByRole('listitem').allTextContents();
    await set('Storybook').click();
    await set('Storybook').click();
    expect(farm).toContain('Pastel palette');
    expect(await tray().getByRole('listitem').allTextContents()).toEqual(farm);
  });

  it('keeps the keyboard focus when picked words are taken out', async () => {
    const focused = () =>
      opened.page.evaluate(
        () =>
          document.activeElement!.getAttribute('aria-label') ??
          document.activeElement!.getAttribute('data-testid'),
      );
    await add('bloom', 'Bloom');
    await add('trail', 'Trail');
    await tray().getByRole('button', { name: 'Remove Bloom' }).click();
    expect(await focused()).toBe('Picked words');
    await tray().getByRole('button', { name: 'Clear' }).click();
    expect(await focused()).toBe('gallery');
  });

  it('forgets a picked word that no longer exists', async () => {
    await opened.page.evaluate(() =>
      localStorage.setItem('combination', JSON.stringify(['long-gone', 'bloom'])),
    );
    // Leaving the page would save over it, so the reload has to read it first.
    await opened.page.reload();
    await tray().waitFor();
    expect(await tray().getByRole('listitem').allTextContents()).toEqual(['Bloom']);
  });

  it('collapses a category on both sides and remembers it', async () => {
    const { page } = opened;
    await page.locator('nav').getByRole('button', { name: 'Lighting', exact: true }).click();
    expect(await card('bloom').count()).toBe(0);
    await page.reload();
    await card('cel-shading').waitFor();
    expect(await card('bloom').count()).toBe(0);
    await page.locator('[data-category=camera]').getByRole('button', { name: 'Show only Camera' }).click();
    expect(await page.locator('[data-testid=gallery] [data-word]').count()).toBe(
      words.filter((w) => w.category === 'camera').length,
    );
    await page.getByRole('button', { name: 'Show everything' }).click();
    expect(await page.locator('[data-testid=gallery] [data-word]').count()).toBe(words.length);
  });

  it('searches with "/" and copies the best match with Enter', async () => {
    await opened.page.keyboard.press('/');
    await opened.page.keyboard.type('lightsaber');
    expect(await title()).toBe('Bloom');
    await opened.page.keyboard.press('Enter');
    await expect.poll(clipboard).toContain('Add bloom');
    await opened.page.keyboard.press('Escape');
    expect(await opened.page.locator('[data-testid=gallery] [data-word]').count()).toBe(words.length);
  });

  const isMoving = (id: string) =>
    card(id)
      .locator('canvas')
      .evaluate(async (canvas: HTMLCanvasElement) => {
        const look = () => canvas.toDataURL();
        const first = look();
        for (let i = 0; i < 15; i++) {
          await new Promise((done) => setTimeout(done, 150));
          if (look() !== first) return true;
        }
        return false;
      });
  const settle = () => opened.page.waitForTimeout(2500);

  it('plays only the selected picture', async () => {
    const { page } = opened;
    await pick('overshoot');
    await settle();
    expect(await isMoving('overshoot')).toBe(true);
    // The rest are saved images, so opening the page does not draw them.
    expect(await page.locator('[data-testid=gallery] canvas').count()).toBe(1);
    const saved = card('anticipation').locator('img');
    await saved.scrollIntoViewIfNeeded();
    await expect
      .poll(() => saved.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    await settle();
    expect(await isMoving('overshoot')).toBe(false);
  }, 60_000);

  it('shows the telling moment of a picture chosen while paused', async () => {
    const { page } = opened;
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    await pick('overshoot');
    await settle();
    const showsStill = await card('overshoot')
      .locator('canvas')
      .evaluate((canvas: HTMLCanvasElement) => {
        const { words, drawPicture } = window.visualDictionary;
        const word = words.find(({ id }) => id === 'overshoot')!;
        const still = document.createElement('canvas');
        [still.width, still.height] = [canvas.width, canvas.height];
        drawPicture(still, word, { time: word.picture.still, asCard: true });
        return canvas.toDataURL() === still.toDataURL();
      });
    expect(showsStill).toBe(true);
  }, 60_000);

  it('draws a picture at full sharpness again once it is paused', async () => {
    const { page } = opened;
    const sharp = () =>
      card('ambient-occlusion')
        .locator('canvas')
        .evaluate((canvas: HTMLCanvasElement) => canvas.width / canvas.clientWidth);
    await pick('ambient-occlusion');
    await page.waitForTimeout(12_000);
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    await expect.poll(sharp).toBeGreaterThan(0.98);
  }, 60_000);

  it('brings a category into view when it is shown alone', async () => {
    const { page } = opened;
    await page.locator('nav').getByRole('button', { name: 'Show only Effects' }).click();
    const [section, gallery] = [
      await page.locator('[data-category=effects]').boundingBox(),
      await page.locator('.overflow-y-auto[data-testid=gallery]').boundingBox(),
    ];
    expect(section!.y - gallery!.y).toBeLessThan(gallery!.height / 2);
  });

  it('zooms the gallery with Ctrl and scroll, keeping the card under the pointer in view', async () => {
    const { page } = opened;
    const width = async () => (await card('hard-shadows').boundingBox())!.width;
    await card('hard-shadows').scrollIntoViewIfNeeded();
    const [detail, before] = [await page.locator('article').boundingBox(), await width()];
    await card('hard-shadows').hover();
    await page.keyboard.down('Control');
    for (let i = 0; i < 3; i++) await page.mouse.wheel(0, -120);
    await page.keyboard.up('Control');
    await expect.poll(width).toBeGreaterThan(before * 2);
    const [hard, soft] = [await card('hard-shadows').boundingBox(), await card('soft-shadows').boundingBox()];
    expect(hard!.y).toBeCloseTo(soft!.y, 0);
    expect(hard!.y).toBeGreaterThanOrEqual(0);
    expect(hard!.y + 100).toBeLessThan(1000);
    expect((await page.locator('article').boundingBox())!.width).toBeCloseTo(detail!.width, 0);
  }, 90_000);

  it('resizes the right pane and remembers it', async () => {
    const { page } = opened;
    const width = async () => (await page.locator('article').boundingBox())!.width;
    const before = await width();
    const handle = (await page.getByRole('separator', { name: 'Resize the right pane' }).boundingBox())!;
    await page.mouse.move(handle.x + handle.width / 2, 500);
    await page.mouse.down();
    await page.mouse.move(handle.x - 250, 500, { steps: 5 });
    await page.mouse.up();
    const after = await width();
    expect(after).toBeGreaterThan(before + 200);
    await page.reload();
    await page.locator('article').waitFor();
    expect(await width()).toBeCloseTo(after, 0);
  });
});
