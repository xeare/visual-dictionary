import { defineWord } from '../../dictionary/word';
import { rect, pointer, type Point } from '../../pictures/sketch';

const cell = 76;
const painted: Point[] = [
  [2, 2],
  [3, 2],
  [4, 2],
  [4, 3],
  [3, 3],
  [2, 3],
  [2, 4],
  [3, 4],
  [5, 3],
  [6, 3],
  [7, 3],
  [7, 2],
  [7, 4],
  [6, 4],
  [6, 2],
  [7, 5],
  [6, 5],
  [4, 4],
  [4, 5],
  [3, 5],
];

export default defineWord({
  name: 'Autotiling',
  summary: 'Edges and corners pick themselves',
  meaning:
    'You paint an area with one kind of tile and the game picks the right piece for each square, an edge, a corner or a middle, by looking at its neighbors.',
  ask: "Add autotiling: choose each tile's edge, corner or middle piece from which of its 8 neighbors are the same terrain, and update the neighbors whenever a tile changes.",
  right: ['One clean outline around the whole area', 'Corners, edges and inside corners all differ'],
  wrong: ['Every square with a border of its own', 'Missing inside corners'],
  searches:
    'rule tiles bitmask 47 tile blob terrain brush edges corners automatically tileset level editor tilemap borders',
  confusedWith: ['wave-function-collapse', 'tiling', 'tile-seams', 'grid-snapping'],
  order: 130,
  picture: {
    kind: 'motion',
    background: '#c99a5f',
    loop: 4.6,
    still: 3.4,
    frames: [0.3, 1.2, 2.1, 3, 4],
    draw({ c }, time, on) {
      for (let i = 0; i < 11; i++)
        for (let j = -1; j < 9; j++) if ((i + j) % 2) rect(c, i * cell, j * cell - 60, cell, cell, '#c08f54');
      const count = Math.min(painted.length, Math.floor(time / 0.16) + 1);
      const placed = painted.slice(0, count);
      const has = (x: number, y: number) => placed.some(([i, j]) => i === x && j === y);
      for (const [grow, color] of [
        [0, '#3f6d2c'],
        [9, '#7cc34f'],
      ] as const)
        for (const [i, j] of placed) {
          const sides = on
            ? [has(i, j - 1), has(i + 1, j), has(i, j + 1), has(i - 1, j)]
            : [false, false, false, false];
          const [top, right, bottom, left] = sides.map((joined) => (joined ? 0 : grow)) as [
            number,
            number,
            number,
            number,
          ];
          const round = (a: boolean, b: boolean) => (a || b ? 0 : 26 - grow);
          const [n, e, s, w] = sides as [boolean, boolean, boolean, boolean];
          c.fillStyle = color;
          c.beginPath();
          c.roundRect(
            i * cell + left,
            j * cell - 60 + top,
            cell - left - right + (e ? 0.6 : 0),
            cell - top - bottom + (s ? 0.6 : 0),
            [round(n, w), round(n, e), round(s, e), round(s, w)],
          );
          c.fill();
        }
      if (on)
        for (const [i, j] of placed)
          for (const [dx, dy] of [
            [1, 1],
            [1, -1],
            [-1, 1],
            [-1, -1],
          ] as const)
            if (has(i + dx, j) && has(i, j + dy) && !has(i + dx, j + dy))
              rect(
                c,
                i * cell + (dx > 0 ? cell - 9 : 0),
                j * cell - 60 + (dy > 0 ? cell - 9 : 0),
                9,
                9,
                '#3f6d2c',
                2,
              );
      const [i, j] = placed[count - 1]!;
      c.strokeStyle = '#fff';
      c.lineWidth = 6;
      c.strokeRect(i * cell, j * cell - 60, cell, cell);
      pointer(c, i * cell + 44, j * cell - 20);
    },
  },
});
