import type { Word } from './word';

/** Where a word's agent image sits, relative to index.html. */
export const referenceFile = (word: Pick<Word, 'id'>) => `refs/${word.id}.png`;

/**
 * The image's path on this computer, or undefined when the page was not opened from a file.
 * An agent can open C:\...\bloom.png but not a link that only works in this browser.
 */
export function referencePath(word: Pick<Word, 'id'>, page: string): string | undefined {
  const url = new URL(referenceFile(word), page);
  if (url.protocol !== 'file:') return undefined;
  const path = decodeURIComponent(url.pathname);
  if (/^\/[A-Za-z]:/.test(path)) return path.slice(1).replaceAll('/', '\\');
  return url.host ? `\\\\${url.host}${path.replaceAll('/', '\\')}` : path;
}

/** What "Copy with image" puts on the clipboard: the sentence, and where an agent finds the image. */
export function requestFor(word: Pick<Word, 'id' | 'ask'>, page: string): string {
  const path = referencePath(word, page);
  return path ? `${word.ask}\nReference image: ${path}` : word.ask;
}
