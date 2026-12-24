import type { Word } from './word';

/** Where a word's agent image sits, relative to index.html. */
export const referenceFile = (word: Pick<Word, 'id'>) => `refs/${word.id}.png`;

/**
 * Where an agent can open the image: its path on this computer, or its link once the page is on the
 * web. Undefined for a page served only to this browser, such as the live preview.
 */
export function referenceAddress(word: Pick<Word, 'id'>, page: string): string | undefined {
  const url = new URL(referenceFile(word), page);
  if (url.protocol === 'https:') return url.href;
  if (url.protocol !== 'file:') return undefined;
  const path = decodeURIComponent(url.pathname);
  if (/^\/[A-Za-z]:/.test(path)) return path.slice(1).replaceAll('/', '\\');
  return url.host ? `\\\\${url.host}${path.replaceAll('/', '\\')}` : path;
}

/** What "Copy with image" puts on the clipboard: the sentence, and where an agent finds the image. */
export function requestFor(word: Pick<Word, 'id' | 'ask'>, page: string): string {
  const address = referenceAddress(word, page);
  return address ? `${word.ask}\nReference image: ${address}` : word.ask;
}

/**
 * What "Copy all" puts on the clipboard: one request for several words at once. Their order matters,
 * because looks can disagree and the agent needs to know which one wins.
 */
export function combinedRequest(words: Pick<Word, 'id' | 'ask'>[], page: string): string {
  if (words.length < 2) return words.map((word) => requestFor(word, page)).join('');
  const parts = words.map((word, i) => `${i + 1}. ${requestFor(word, page)}`);
  return [
    'Combine all of these in one result. Where two of them disagree, follow the earlier one.',
    ...parts,
  ].join('\n\n');
}
