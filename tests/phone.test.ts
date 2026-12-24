import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { openPage } from '../scripts/open-page';
import { words } from '../src/dictionary/dictionary';

// Runs the built index.html, like page.test.ts, on a phone's screen.
const portrait = { width: 390, height: 844 };
let opened: Awaited<ReturnType<typeof openPage>>;
beforeAll(async () => {
  opened = await openPage({ viewport: portrait, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
}, 60_000);
afterAll(() => opened?.close());

describe('on a phone', () => {
  const card = (id: string) => opened.page.locator(`[data-testid=gallery] [data-word="${id}"]`);
  const wordPage = () => opened.page.getByTestId('word-page');
  const title = () => wordPage().locator('h2').textContent();
  const address = () => new URL(opened.page.url()).hash;
  const tooWide = () =>
    opened.page.evaluate(() =>
      [...document.querySelectorAll('body *')]
        .filter((element) => element.getBoundingClientRect().right > innerWidth + 1)
        .map((element) => element.outerHTML.slice(0, 120)),
    );
  /** A fresh visit, not a jump within the page already open. */
  async function visit(hash = '') {
    const { page } = opened;
    const home = page.url().split('#')[0]!;
    await page.evaluate(() => localStorage.clear());
    await page.goto('about:blank');
    await page.goto(home + hash);
    await card('cel-shading').waitFor({ state: 'attached' });
  }

  beforeEach(async () => {
    await opened.page.setViewportSize(portrait);
    await visit();
  });

  it.each([
    [320, 568],
    [390, 844],
    [844, 390],
  ])('fits a %i by %i screen', async (width, height) => {
    await opened.page.setViewportSize({ width, height });
    expect(await wordPage().count()).toBe(0);
    expect(await tooWide()).toEqual([]);
    await card('cel-shading').tap();
    await wordPage().waitFor();
    expect(await tooWide()).toEqual([]);
  });

  it('opens a word over the gallery, and Back returns to the same place', async () => {
    const { page } = opened;
    await card('bloom').scrollIntoViewIfNeeded();
    const before = await card('bloom').boundingBox();
    // The corner where a mouse would find the Copy button.
    await card('bloom').tap({ position: { x: before!.width - 20, y: 20 } });
    expect([await title(), address()]).toEqual(['Bloom', '#bloom']);
    await page.goBack();
    await expect.poll(() => wordPage().count()).toBe(0);
    expect([await card('bloom').boundingBox(), address()]).toEqual([before, '']);
  });

  it('steps back through look-alikes one at a time, or closes them all at once', async () => {
    const { page } = opened;
    const lookAlikes = () => wordPage().locator('section').last().getByRole('button');
    await card('bloom').tap();
    await lookAlikes().first().tap();
    await expect.poll(title).not.toBe('Bloom');
    expect(await wordPage().evaluate((element) => element.scrollTop)).toBe(0);
    await page.goBack();
    await expect.poll(title).toBe('Bloom');
    await lookAlikes().first().tap();
    await expect.poll(title).not.toBe('Bloom');
    await page.getByRole('button', { name: 'Back to all pictures' }).tap();
    await expect.poll(() => wordPage().count()).toBe(0);
    expect(address()).toBe('');
  });

  it('combines words picked on their own pages, and the tray fits', async () => {
    const { page } = opened;
    for (const id of ['bloom', 'exaggerated-proportions', 'anamorphic-flare', 'trail']) {
      await card(id).tap();
      await wordPage().getByRole('button', { name: 'Combine with other words' }).tap();
      await page.goBack();
      await expect.poll(() => wordPage().count()).toBe(0);
    }
    for (const [width, height] of [
      [390, 844],
      [320, 568],
      [844, 390],
    ] as const) {
      await page.setViewportSize({ width, height });
      expect(await tooWide()).toEqual([]);
      const gallery = await page.locator('.overflow-y-auto[data-testid=gallery]').boundingBox();
      expect(gallery!.height, 'room left for pictures').toBeGreaterThan(height * 0.3);
    }
    await page.getByRole('button', { name: 'Copy all 4' }).tap();
    await page.getByRole('button', { name: 'Copied' }).waitFor();
  });

  it('opens the word in the address, and can still get to the gallery', async () => {
    await visit('#trail');
    expect(await title()).toBe('Trail');
    await opened.page.getByRole('button', { name: 'Back to all pictures' }).tap();
    await expect.poll(() => wordPage().count()).toBe(0);
    expect(address()).toBe('');
  });

  it('keeps search results in view until one is tapped, and after coming back', async () => {
    const { page } = opened;
    const shown = page.locator('[data-testid=gallery] [data-word]');
    await page.getByRole('searchbox').fill('lightsaber');
    expect(await wordPage().count()).toBe(0);
    const found = await shown.count();
    expect(found).toBeLessThan(words.length);
    await card('bloom').tap();
    expect(await title()).toBe('Bloom');
    await page.goBack();
    await expect.poll(() => wordPage().count()).toBe(0);
    expect(await shown.count()).toBe(found);
  });

  it('shows one category or all of them from the list', async () => {
    const { page } = opened;
    const list = page.getByRole('combobox', { name: 'Category' });
    const shown = page.locator('[data-testid=gallery] [data-word]');
    await list.selectOption('camera');
    expect(await shown.count()).toBe(words.filter(({ category }) => category === 'camera').length);
    await list.selectOption('all');
    expect(await shown.count()).toBe(words.length);
  });

  it('keeps the word when the screen grows to show both panes', async () => {
    const { page } = opened;
    await card('bloom').tap();
    await page.setViewportSize({ width: 1400, height: 900 });
    await expect.poll(() => wordPage().count()).toBe(0);
    expect(await page.locator('article h2').textContent()).toBe('Bloom');
    const [gallery, detail] = [
      await page.locator('.overflow-y-auto[data-testid=gallery]').boundingBox(),
      await page.locator('article').boundingBox(),
    ];
    expect(gallery!.width).toBeGreaterThan(detail!.width);
    expect(detail!.width).toBeGreaterThan(290);
  });

  it('reports no problems', () => expect(opened.problems).toEqual([]));
});
