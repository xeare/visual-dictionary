import { categories as headings } from '../words/categories';
import type { Word, WordEntry } from './word';

export interface Category {
  id: string;
  name: string;
  words: Word[];
}

const files = import.meta.glob<{ default: WordEntry }>('../words/*/*.ts', { eager: true });

const byOrder = (a: Word, b: Word) => (a.order ?? 1000) - (b.order ?? 1000) || a.name.localeCompare(b.name);

/** Every word, in the order it appears on screen. Adding or deleting a file in words/ is all it takes. */
export const words: Word[] = headings.flatMap(({ id: category }) =>
  Object.entries(files)
    .filter(([path]) => path.includes(`/words/${category}/`))
    .map(([path, file]) => ({ ...file.default, category, id: path.replace(/^.*\/(.+)\.ts$/, '$1') }))
    .sort(byOrder),
);

export const categories: Category[] = headings.map(({ id, name }) => ({
  id,
  name,
  words: words.filter((word) => word.category === id),
}));

const byId = new Map(words.map((word) => [word.id, word]));

export const findWord = (id: string): Word | undefined => byId.get(id);

/** Files whose folder is not a category, which would otherwise vanish without a trace. */
export const strayFiles = Object.keys(files).filter(
  (path) => !headings.some(({ id }) => path.includes(`/words/${id}/`)),
);
