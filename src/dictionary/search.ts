import type { Word } from './word';

const filler = new Set(
  'a an the it its is to and or of my like more less too very feels feel looks look want make i that this with at on in is of when where some something'.split(
    ' ',
  ),
);
const split = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
const stem = (term: string) => term.replace(/(ing|ed|es|y|s)$/, '');

function score(word: Word, terms: string[]): number {
  const name = word.name.toLowerCase();
  const known = split(`${word.name} ${word.summary} ${word.searches} ${word.meaning}`);
  let matched = 0;
  const total = terms.reduce((sum, term) => {
    const start = stem(term);
    const loosely = start.length > 2 && known.some((entry) => entry.startsWith(start));
    const points = (name.startsWith(term) ? 4 : 0) + (known.includes(term) ? 3 : loosely ? 2 : 0);
    if (points) matched++;
    return sum + points;
  }, 0);
  // Matching the whole description beats matching one part of it well.
  return total * (matched / terms.length);
}

/** Words matching a loose description such as "too floaty", best first. An empty query matches nothing. */
export function search(words: Word[], query: string): Word[] {
  const terms = split(query).filter((term) => term.length > 1 && !filler.has(term));
  return words
    .map((word) => ({ word, points: score(word, terms) }))
    .filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points)
    .map(({ word }) => word);
}
