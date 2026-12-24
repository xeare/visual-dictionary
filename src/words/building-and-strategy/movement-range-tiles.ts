import { defineWord } from '../../dictionary/word';
import { enemyRed, rect, line, along, type Point } from '../../pictures/sketch';
import { drawFromAbove } from '../../pictures/top-down';

const cell = 76;
const walls = ['4,1', '4,2', '4,3', '5,3', '7,5', '2,5'];
const blocked = (x: number, y: number) => walls.includes(`${x},${y}`);
/** Steps from the unit to each tile it can reach, walking around walls. */
const steps = (() => {
  const found = new Map([['3,3', 0]]);
  const queue: Point[] = [[3, 3]];
  for (const [x, y] of queue)
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const key = `${x + dx},${y + dy}`;
      const next = found.get(`${x},${y}`)! + 1;
      if (found.has(key) || blocked(x + dx, y + dy) || next > 4) continue;
      found.set(key, next);
      queue.push([x + dx, y + dy]);
    }
  return found;
})();
const foe: Point = [6, 4];

export default defineWord({
  name: 'Movement range tiles',
  summary: 'Colored squares show possible moves',
  meaning:
    'Pick a unit and every square it can reach this turn lights up, usually in blue, with squares it can attack in red. Walls and rough ground shrink the area.',
  ask: 'Add movement range tiles: on selecting a unit, flood outward by movement cost, tint reachable tiles blue and attackable ones red, stop at walls, and preview the path under the cursor.',
  right: ['The area bends around walls', 'Moving and attacking have different colors'],
  wrong: ['A plain circle that ignores walls', 'Tiles lit up that cannot really be reached'],
  searches:
    'tactics grid reachable squares fire emblem xcom advance wars turn based highlight blue red where can i move chess',
  confusedWith: ['range-circle', 'hex-grid', 'attack-marker'],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#7d9a63',
    loop: 4,
    still: 1.5,
    frames: [0.2, 0.7, 1.5, 2.4, 3.4],
    draw(pen, time, on) {
      const { c, ease } = pen;
      const place = (x: number, y: number): Point => [x * cell, y * cell - 45];
      for (let i = 0; i < 11; i++)
        for (let j = -1; j < 9; j++) if ((i + j) % 2) rect(c, ...place(i, j), cell, cell, '#8aa86e');
      if (on)
        for (const [key, far] of steps) {
          const [x, y] = key.split(',').map(Number) as Point;
          const g = ease((time - 0.3 - far * 0.09) / 0.15);
          if (g <= 0) continue;
          const [px, py] = place(x, y);
          const red = x === foe[0] && y === foe[1];
          rect(
            c,
            px + 4,
            py + 4,
            cell - 8,
            cell - 8,
            red ? '#ff4a3cd0' : far > 3 ? '#ff6a5ab0' : '#3f9dffc0',
            10,
          );
        }
      for (const wall of walls) {
        const [px, py] = place(...(wall.split(',').map(Number) as Point));
        rect(c, px, py, cell, cell, '#4c4a52', 8);
        rect(c, px, py - 10, cell, cell - 8, '#77747f', 8);
      }
      const route: Point[] = [
        [3, 3],
        [3, 4],
        [4, 4],
        [5, 4],
      ];
      const middle = ([x, y]: Point): Point => [x * cell + cell / 2, y * cell - 45 + cell / 2];
      if (on && time > 1.2 && time < 3) line(c, route.map(middle), 12, '#fff', [1, 22]);
      const [x, y, facing] = along(route.map(middle), (time - 1.9) / 1.1);
      drawFromAbove(pen, x, y, facing || 0, { size: 25 });
      drawFromAbove(pen, ...middle(foe), Math.PI, { size: 25, color: enemyRed });
    },
  },
});
