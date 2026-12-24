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

/** Word id to a fingerprint of everything its images are made from, so stale images can be spotted. */
export async function fingerprints(): Promise<Record<string, string>> {
  const shared = await sourcesOf(drawing);
  const texts = new Map<string, Promise<string>>();
  const textOf = (path: string) => {
    if (!texts.has(path)) texts.set(path, read(path));
    return texts.get(path)!;
  };
  const found: Record<string, string> = {};
  for (const folder of await readdir(new URL('src/words/', project), { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    for (const file of await readdir(new URL(`src/words/${folder.name}/`, project))) {
      const own = await sourcesOf(`src/words/${folder.name}/${file}`);
      const hash = createHash('sha256');
      for (const path of [...new Set([...own, ...shared])].sort()) hash.update(await textOf(path));
      found[file.replace(/\.ts$/, '')] = hash.digest('hex').slice(0, 16);
    }
  }
  return found;
}

export async function savedFingerprints(): Promise<Record<string, string>> {
  try {
    return JSON.parse(await readFile(manifestFile, 'utf8')) as Record<string, string>;
  } catch {
    return {};
  }
}
