import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, disc, line, type Point } from '../../pictures/sketch';

const cell = 76;
/** Whether a road crosses the border to the right of, or below, a tile. */
const crosses = (i: number, j: number, way: number) => scatter(i * 7.3 + j * 13.7 + way * 101 + 2) > 0.46;

export default defineWord({
  name: 'Wave function collapse',
  summary: 'Tiles that always match their neighbors',
  meaning:
    'Every square starts out able to be any tile. One is chosen, which rules out tiles beside it that would not fit, and so on until the map is full. Roads always meet roads.',
  ask: 'Generate the map with wave function collapse: give each tile rules for what may touch each side, repeatedly fix the cell with the fewest options, remove options that no longer fit, and restart if stuck.',
  right: ['Every edge continues into the next tile', 'Large maps built from a few tiles'],
  wrong: ['Roads that end at a tile border', 'The same pattern repeating (that is tiling)'],
  searches:
    'wfc procedural tiles constraint solver sudoku map generator roads connect townscaper bad north tile rules fit together',
  confusedWith: ['autotiling', 'modular-pieces', 'tiling'],
  order: 110,
  picture: {
    kind: 'motion',
    background: '#26402f',
    loop: 4.4,
    still: 3.6,
    frames: [0.2, 1.1, 2, 2.9, 3.9],
    draw({ c, clamp }, time, on) {
      for (let i = -1; i < 11; i++)
        for (let j = -1; j < 9; j++) {
          const [x, y] = [i * cell, j * cell - 82];
          const when = 0.25 + Math.hypot(i - 4.5, j - 4) * 0.52 + scatter(i * 5 + j * 17) * 0.4;
          if (time < when) {
            rect(c, x + 2, y + 2, cell - 4, cell - 4, '#1b2d22', 6);
            const left = 9 - Math.floor(clamp(1.4 - (when - time)) * 6);
            for (let k = 0; k < left; k++)
              rect(c, x + 12 + (k % 3) * 19, y + 12 + Math.floor(k / 3) * 19, 14, 14, '#4f7f5f', 3);
            continue;
          }
          rect(c, x, y, cell + 0.5, cell + 0.5, '#6fb35a');
          const open = on
            ? [crosses(i, j, 0), crosses(i, j, 1), crosses(i - 1, j, 0), crosses(i, j - 1, 1)]
            : [0, 1, 2, 3].map((k) => scatter(i * 11 + j * 29 + k * 3 + 5) > 0.46);
          const middle: Point = [x + cell / 2, y + cell / 2];
          const ends: Point[] = [
            [x + cell, middle[1]],
            [middle[0], y + cell],
            [x, middle[1]],
            [middle[0], y],
          ];
          if (!open.some(Boolean)) {
            disc(c, ...middle, 22, '#3f7f43');
            disc(c, middle[0] - 5, middle[1] - 6, 12, '#569a50');
          }
          c.save();
          c.beginPath();
          c.rect(x, y, cell + 0.5, cell + 0.5);
          c.clip();
          for (const [w, color] of [
            [34, '#8a7a55'],
            [26, '#ead9a4'],
          ] as const)
            for (const [k, end] of ends.entries()) if (open[k]) line(c, [middle, end], w, color);
          c.restore();
        }
    },
  },
});
