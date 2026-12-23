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
