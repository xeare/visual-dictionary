import { describe, expect, it } from 'vitest';
import { findWord, strayFiles, words } from '../src/dictionary/dictionary';

const tools = /\b(blender|unreal|unity|godot|three\.?js|niagara|eevee|webgl)\b/i;
const count = (text: string) => text.trim().split(/\s+/).length;

it('every file in words/ sits in a known category folder', () => {
  expect(strayFiles).toEqual([]);
});

it('no two words share an id', () => {
  expect(new Set(words.map(({ id }) => id)).size).toBe(words.length);
});

describe.each(words.map((word) => [word.id, word] as const))('%s', (id, word) => {
  it('has a file name that matches its name', () => {
    expect(id).toBe(word.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  });

  it('has short, plain text', () => {
    expect(count(word.summary)).toBeLessThanOrEqual(6);
    expect(word.summary).not.toMatch(/\.$/);
    expect(word.meaning).toMatch(/[.!?]$/);
    expect(count(word.meaning)).toBeLessThanOrEqual(45);
    expect(word.ask).toMatch(/\.$/);
    expect(count(word.ask)).toBeLessThanOrEqual(35);
  });

  it('names the technique, never a tool', () => {
    for (const text of [word.summary, word.meaning, word.ask, ...word.right, ...word.wrong])
      expect(text).not.toMatch(tools);
  });

  it('says how to tell right from wrong', () => {
    expect(word.right.length).toBeGreaterThan(0);
    expect(word.wrong.length).toBeGreaterThan(0);
  });

  it('can be found by someone who does not know the term', () => {
    expect(count(word.searches)).toBeGreaterThanOrEqual(6);
  });

  it('points only at look-alikes that exist', () => {
    expect(word.confusedWith.length).toBeGreaterThan(0);
    for (const other of word.confusedWith) expect(findWord(other), other).toBeDefined();
    expect(word.confusedWith).not.toContain(id);
  });

  it('has moments an agent can read', () => {
    const { picture } = word;
    if (picture.kind === 'motion') {
      expect(picture.frames, 'anything that moves needs five frames').toBeDefined();
      for (const time of [picture.still, ...picture.frames!]) expect(time).toBeLessThan(picture.loop);
    }
    if (picture.frames) expect([...picture.frames].sort((a, b) => a - b)).toEqual(picture.frames);
  });
});
