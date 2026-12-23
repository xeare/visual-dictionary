import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';

it('has the same skill for every agent', async () => {
  const read = (folder: string) =>
    readFile(new URL(`../${folder}/skills/dictionary-words/SKILL.md`, import.meta.url), 'utf8');
  expect(await read('.claude')).toBe(await read('.agents'));
});
