import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { project } from './open-page';

export const refs = new URL('refs/', project);
/** What the gallery shows for every card that is not selected. */
export const cards = new URL('cards/', project);
export const manifestFile = new URL('manifest.json', refs);

const read = async (path: string) =>
  (await readFile(new URL(path, project), 'utf8')).replaceAll('\r\n', '\n');

/** Draws the images, so it and everything it imports can change any of them. */
const drawing = 'src/pictures/reference-sheet.ts';

/** A file and every file it imports, however far down. Types are left out: they cannot change a picture. */
export async function sourcesOf(path: string, found = new Set<string>()): Promise<Set<string>> {
  if (found.has(path)) return found;
  found.add(path);
  const imports = (await read(path)).matchAll(
    /^(?:import|export)\s+(?!type\b)(?:[\w*{][^;'"`]*?\sfrom\s+)?'(\.[^']+)'/gm,
  );
  for (const [, target] of imports) {
    const file = new URL(`${target}.ts`, new URL(path, project)).href.slice(project.href.length);
    // Loads words and gives them types, but draws nothing.
    if (!file.startsWith('src/dictionary/')) await sourcesOf(file, found);
  }
  return found;
}

/**
 * A word's file without the fields its images do not show, so that linking a look-alike or fixing a
 * search term does not redraw anything. Counts on Prettier's layout: fields are indented by two.
 */
export function drawnPart(source: string): string {
  const start = source.indexOf('defineWord({');
  if (start < 0) return source;
  const entry = source
    .slice(start)
    .replace(/^  (?:summary|ask|right|wrong|searches|confusedWith|order):[\s\S]*?(?=^  \w+:|^\}\);)/gm, '');
  return source.slice(0, start) + entry;
}

/** What the images were made from, so stale ones can be spotted. */
export interface Fingerprints {
  /** Everything that draws, whatever the word. */
  engine: string;
  /** Word id to its own file and the helpers only some words use. */
  words: Record<string, string>;
}

export async function fingerprints(): Promise<Fingerprints> {
  const shared = await sourcesOf(drawing);
  const texts = new Map<string, Promise<string>>();
  const textOf = (path: string) => {
    if (!texts.has(path))
      texts.set(path, path.startsWith('src/words/') ? read(path).then(drawnPart) : read(path));
    return texts.get(path)!;
  };
  const fingerprint = async (paths: Iterable<string>) => {
    const hash = createHash('sha256');
    for (const path of [...paths].sort()) hash.update(await textOf(path));
    return hash.digest('hex').slice(0, 16);
  };
  const words: Record<string, string> = {};
  for (const folder of await readdir(new URL('src/words/', project), { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    for (const file of await readdir(new URL(`src/words/${folder.name}/`, project))) {
      const own = await sourcesOf(`src/words/${folder.name}/${file}`);
      words[file.replace(/\.ts$/, '')] = await fingerprint([...own].filter((path) => !shared.has(path)));
    }
  }
  return { engine: await fingerprint(shared), words };
}

/** What the saved images were made from. Empty when that is missing or unreadable, so all are redrawn. */
export async function savedFingerprints(): Promise<Fingerprints> {
  const nothing = { engine: '', words: {} };
  try {
    const saved = JSON.parse(await readFile(manifestFile, 'utf8')) as Partial<Fingerprints>;
    return typeof saved.engine === 'string' && typeof saved.words === 'object'
      ? { ...nothing, ...saved }
      : nothing;
  } catch {
    return nothing;
  }
}
