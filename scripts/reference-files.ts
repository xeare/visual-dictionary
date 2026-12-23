import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { project } from './open-page';

export const refs = new URL('refs/', project);
/** What the gallery shows for every card that is not selected. */
export const cards = new URL('cards/', project);
export const manifestFile = new URL('manifest.json', refs);

const read = async (path: string) =>
  (await readFile(new URL(path, project), 'utf8')).replaceAll('\r\n', '\n');

/** Word id to a fingerprint of everything its images are made from, so stale images can be spotted. */
export async function fingerprints(): Promise<Record<string, string>> {
  const drawing = (await readdir(new URL('src/pictures/', project)))
    .sort()
    .map((file) => `src/pictures/${file}`);
  const shared = await Promise.all(drawing.map(read));
  const found: Record<string, string> = {};
  for (const folder of await readdir(new URL('src/words/', project), { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    for (const file of await readdir(new URL(`src/words/${folder.name}/`, project))) {
      const own = await read(`src/words/${folder.name}/${file}`);
      const hash = createHash('sha256').update(own);
      for (const text of shared) hash.update(text);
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
