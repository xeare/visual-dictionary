import { defineWord } from '../../dictionary/word';
import { disc, line, shape, write, along, coin, type Point } from '../../pictures/sketch';
import { drawFromAbove } from '../../pictures/top-down';

export default defineWord({
  name: 'Branching paths',
  summary: 'The way splits into choices',
  meaning:
    'The route forks into two or more ways that differ, such as short and dangerous or long and safe, and usually join up again later. The choice makes the level feel like yours.',
  ask: 'Add branching paths: split the route in two with a visible difference between them, such as risk against length, reward both, and join them again before the next big moment.',
  right: ['You can tell the ways apart before choosing', 'Both ways lead somewhere worth going'],
  wrong: [
    'Two ways that are the same',
    'One way that is a plain dead end',
    'A choice you only notice afterwards',
  ],
  searches:
    'fork in the road split route choose your way linear level multiple routes risk reward alternate path options corridor',
  confusedWith: ['hub-and-spoke', 'secret-area', 'leading-lines', 'skill-tree'],
  order: 100,
  picture: {
    kind: 'motion',
    background: '#2f4a2c',
    loop: 4.6,
    still: 2,
    frames: [0.3, 1.3, 2.2, 3.1, 4.2],
    draw(pen, time, on) {
      const { c } = pen;
      const upper: Point[] = [
        [40, 260],
        [200, 260],
        [260, 110],
        [520, 110],
        [580, 260],
        [740, 260],
      ];
      const lower: Point[] = [
        [40, 260],
        [200, 260],
        [260, 410],
        [520, 410],
        [580, 260],
        [740, 260],
      ];
      const straight: Point[] = [
        [40, 260],
        [740, 260],
      ];
      const long = (path: Point[]) => [[-300, 260] as Point, ...path, [1100, 260] as Point];
      for (const [w, color] of [
        [118, '#1c2e1b'],
        [92, '#d9c08a'],
      ] as const)
        if (on) {
          line(c, long(upper), w, color);
          line(c, long(lower), w, color);
        } else line(c, long(straight), w, color);
      if (on) {
        for (const x of [330, 390, 450])
          shape(
            c,
            [
              [x - 20, 130],
              [x, 84],
              [x + 20, 130],
            ],
            '#e8503a',
          );
        coin(c, 510, 108, 22);
        for (const x of [330, 420, 510]) disc(c, x, 412, 12, '#ffffffc0');
      }
      const t = time / 4.3;
      for (const [i, path] of (on ? [upper, lower] : [straight]).entries()) {
        if (i === 1) {
          const [gx, gy, gf] = along(path, t);
          if (t > 0.24 && t < 0.78) drawFromAbove(pen, gx, gy, gf, { size: 30, alpha: 0.6 });
        } else drawFromAbove(pen, ...along(path, t), { size: 30 });
      }
      if (on && t < 0.26) write(c, '?', along(upper, t)[0], 185, 60, '#fff', { edge: true });
    },
  },
});
