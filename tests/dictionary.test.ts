import { describe, expect, it } from 'vitest';
import { words } from '../src/dictionary/dictionary';
import { combinedRequest, requestFor } from '../src/dictionary/request';
import { search } from '../src/dictionary/search';

describe('searching by a loose description', () => {
  it.each([
    ['glowing edges', 'rim-light'],
    ['lightsaber', 'bloom'],
    ['minecraft', 'voxel'],
    ['vertigo', 'dolly-zoom'],
    ['thanos', 'dissolve'],
    ['blurry background', 'depth-of-field'],
    ['cel', 'cel-shading'],
    ['floor looks wet', 'wetness'],
    ['hair looks like a helmet', 'strand-hair'],
    ['feet skate', 'foot-sliding'],
    ['button ignored', 'input-buffering'],
    ['too dark at night', 'moonlight'],
    ['big statue looks small', 'scale-reference'],
  ])('"%s" leads with %s', (query, id) => {
    expect(search(words, query)[0]?.id).toBe(id);
  });

  it.each([
    ['water too flat', 'ocean-waves'],
    ['everything vanishes suddenly', 'dissolve'],
  ])('"%s" has %s near the top', (query, id) => {
    expect(
      search(words, query)
        .slice(0, 4)
        .map((word) => word.id),
    ).toContain(id);
  });

  it('puts every likely cause of a vague complaint first', () => {
    const found = search(words, 'too floaty').map(({ id }) => id);
    expect(found.slice(0, 3).toSorted()).toEqual(['anticipation', 'follow-through', 'hit-stop']);
  });

  it.each(['', '   ', 'the', 'qqqq'])('"%s" matches nothing', (query) => {
    expect(search(words, query)).toEqual([]);
  });
});

describe('what gets copied', () => {
  const word = { id: 'bloom', ask: 'Add bloom.' };
  it('includes a Windows path when opened from a Windows folder', () => {
    expect(requestFor(word, 'file:///C:/Users/HT/my%20games/dictionary/index.html')).toBe(
      'Add bloom.\nReference image: C:\\Users\\HT\\my games\\dictionary\\refs\\bloom.png',
    );
  });
  it('includes a plain path on other systems', () => {
    expect(requestFor(word, 'file:///home/me/dictionary/index.html')).toBe(
      'Add bloom.\nReference image: /home/me/dictionary/refs/bloom.png',
    );
  });
  it('includes a link once the page is on the web', () => {
    expect(requestFor(word, 'https://someone.github.io/dictionary/#trail')).toBe(
      'Add bloom.\nReference image: https://someone.github.io/dictionary/refs/bloom.png',
    );
  });
  it('leaves the image out when only this browser can open it', () => {
    expect(requestFor(word, 'http://localhost:5173/')).toBe('Add bloom.');
  });
});

describe('several words in one request', () => {
  const page = 'https://someone.github.io/dictionary/';
  const bloom = { id: 'bloom', ask: 'Add bloom.' };
  const trail = { id: 'trail', ask: 'Add a trail.' };

  it('numbers them in the order they were picked, each with its image', () => {
    expect(combinedRequest([trail, bloom], page)).toBe(
      [
        'Combine all of these in one result. Where two of them disagree, follow the earlier one.',
        `1. Add a trail.\nReference image: ${page}refs/trail.png`,
        `2. Add bloom.\nReference image: ${page}refs/bloom.png`,
      ].join('\n\n'),
    );
  });
  it('is an ordinary request when there is only one', () => {
    expect(combinedRequest([bloom], page)).toBe(requestFor(bloom, page));
  });
});
