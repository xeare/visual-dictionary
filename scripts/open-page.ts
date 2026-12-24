import { availableParallelism } from 'node:os';
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright-core';

export const project = new URL('../', import.meta.url);

/** Uses a browser that is already installed, so nothing has to be downloaded. */
async function launch(): Promise<Browser> {
  const args = ['--enable-unsafe-swiftshader'];
  const choices = process.env.CHROME_PATH
    ? [{ executablePath: process.env.CHROME_PATH }]
    : [{ channel: 'chrome' }, { channel: 'msedge' }, {}];
  const failures: unknown[] = [];
  for (const choice of choices) {
    try {
      return await chromium.launch({ ...choice, args });
    } catch (error) {
      failures.push(error);
    }
  }
  throw new AggregateError(failures, 'Install Chrome or Edge, or set CHROME_PATH to a Chromium browser.');
}

/**
 * Opens the built index.html the way a double-click does: from disk, with no network. `problems`
 * collects anything the page reports as an error, including effects that fail to compile. `device`
 * describes the screen, a desktop one unless told otherwise.
 */
export async function openPage(
  device: BrowserContextOptions = { viewport: { width: 1920, height: 1000 } },
): Promise<{ page: Page; problems: string[]; close: () => Promise<void> }> {
  const browser = await launch();
  const context = await browser.newContext({ ...device, offline: true });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const page = await context.newPage();
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    // The build opens the page before it has saved the cards of new words. A test checks they all load.
    if (message.location().url.includes('/cards/')) return;
    if (message.type() === 'error') problems.push(message.text());
  });
  await page.goto(new URL('index.html', project).href);
  await page.waitForFunction(() => 'visualDictionary' in window);
  return { page, problems, close: () => browser.close() };
}

type OpenedPage = Awaited<ReturnType<typeof openPage>>;

/**
 * Several copies of the page, each in its own browser, for drawing many pictures at once. `use`
 * waits for a free one and has it to itself until the work is done. Opens as many as the computer
 * can keep busy, but never more than `most`.
 */
export async function openPages(most = Infinity) {
  const count = Math.max(1, Math.min(most, 5, Math.floor(availableParallelism() / 2)));
  const results = await Promise.allSettled(Array.from({ length: count }, () => openPage()));
  const all = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []));
  const close = async () => void (await Promise.all(all.map((opened) => opened.close())));
  const failed = results.find((result) => result.status === 'rejected');
  if (failed) {
    await close();
    throw failed.reason;
  }

  const free = [...all];
  const waiting: ((opened: OpenedPage) => void)[] = [];
  return {
    async use<T>(work: (opened: OpenedPage) => Promise<T>): Promise<T> {
      const mine = free.pop() ?? (await new Promise<OpenedPage>((resolve) => waiting.push(resolve)));
      try {
        return await work(mine);
      } finally {
        const next = waiting.shift();
        if (next) next(mine);
        else free.push(mine);
      }
    },
    problems: () => all.flatMap(({ problems }) => problems),
    close,
  };
}
