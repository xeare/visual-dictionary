import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { disc, hoop, type Point } from '../../pictures/sketch';

const gap = 92;
const inside = (seed: number): Point => [scatter(seed) * 780 - 10, scatter(seed + 0.37) * 620 - 50];
const spread = (() => {
  const kept: Point[] = [];
  for (let i = 0; i < 4000 && kept.length < 58; i++) {
    const at = inside(i * 1.31 + 3);
    if (kept.every(([x, y]) => Math.hypot(x - at[0], y - at[1]) > gap * 0.86)) kept.push(at);
  }
  return kept;
})();
const anywhere = spread.map((_, i) => inside(i * 2.17 + 900));

export default defineWord({
  name: 'Poisson disk scattering',
  summary: 'Random but never too close',
  meaning:
    'Things are placed at random, but no two may be nearer than a set distance. Trees, stars or enemies end up spread the way nature does it, without clumps or rows.',
  ask: 'Scatter these with Poisson disk sampling: random positions with a minimum distance between any two, set per object size, so there are no overlaps, clumps, holes or visible rows.',
  right: ['Natural spacing with no overlaps', 'No rows and no big holes'],
  wrong: ['Clumps and bald patches, which plain random gives', 'A visible grid'],
  searches:
    'blue noise random placement trees overlap clumps even spacing forest distribution minimum distance grass props scatter bunched up',
  confusedWith: ['voronoi-cells', 'pattern-break', 'set-dressing'],
  order: 120,
  picture: {
    kind: 'motion',
    background: '#7ab86a',
    loop: 4,
    still: 3,
    frames: [0.3, 1, 1.7, 2.4, 3.4],
    draw({ c, ease }, time, on) {
      const shown = (i: number) => ease((time - (i / spread.length) * 2.3) / 0.2);
      const places = on ? spread : anywhere;
      if (on)
        for (const [i, [x, y]] of places.entries())
          if (shown(i) > 0) hoop(c, x, y, gap * 0.43, 3, '#ffffff70');
      for (const [i, [x, y]] of places.entries()) {
        const size = shown(i) * (28 + scatter(i) * 5);
        disc(c, x + 6, y + 9, size, '#0003');
      }
      for (const [i, [x, y]] of places.entries()) {
        const size = shown(i) * (28 + scatter(i) * 5);
        disc(c, x, y, size, '#1f5a34');
        disc(c, x - 2, y - 3, size * 0.84, '#2f7a42');
        disc(c, x - 7, y - 9, size * 0.42, '#4c9a55');
      }
    },
  },
});
