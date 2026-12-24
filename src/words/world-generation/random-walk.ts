import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { ink, rect, type Point } from '../../pictures/sketch';

const cell = 38;
const walk = (() => {
  let [x, y] = [9, 7];
  const cells: Point[] = [[x, y]];
  for (let i = 0; i < 260; i++) {
    const way = Math.floor(scatter(i * 3.1 + 2286) * 4);
    const [dx, dy] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ][way]!;
    x = Math.max(0, Math.min(19, x + dx!));
    y = Math.max(0, Math.min(13, y + dy!));
    cells.push([x, y]);
  }
  return cells;
})();

export default defineWord({
  name: 'Random walk',
  summary: 'A wandering digger carves tunnels',
  meaning:
    "A digger starts in solid rock and keeps taking one step in a random direction, clearing whatever it enters. The result is one connected, winding cave. Also called drunkard's walk.",
  ask: 'Carve the level with a random walk: start in solid tiles, step in random directions clearing each tile, and stop at about 40 percent open. Add a slight pull toward unexplored areas.',
  right: ['Everything is connected', 'Winding tunnels with open pockets'],
  wrong: [
    'A straight corridor',
    'One blob in the middle, because the digger never left',
    'Separate caves that do not touch',
  ],
  searches:
    'drunkards walk drunken digger tunnels cave carve procedural mine winding passages connected level generator nuclear throne',
  confusedWith: ['cellular-automata-caves', 'wander', 'bsp-dungeon'],
  order: 100,
  picture: {
    kind: 'motion',
    background: '#4a2f22',
    loop: 5,
    still: 4,
    frames: [0.3, 1.2, 2.2, 3.3, 4.6],
    draw({ c, clamp }, time, on) {
      const place = ([x, y]: Point): Point => [x * cell, y * cell - 6];
      for (let i = 0; i < 20; i++)
        for (let j = -2; j < 17; j++)
          if (scatter(i * 31 + j) > 0.72) rect(c, i * cell + 8, j * cell, 14, 10, '#5d3d2d', 4);
      const steps = Math.floor(clamp(time / 4.4) * 260);
      const dug = on
        ? walk.slice(0, steps + 1)
        : Array.from({ length: Math.floor(steps / 14) + 2 }, (_, i): Point => [i, 7]);
      for (const at of dug) {
        const [x, y] = place(at);
        rect(c, x - 5, y - 5, cell + 10, cell + 10, '#24140d', 4);
      }
      for (const at of dug) {
        const [x, y] = place(at);
        rect(c, x, y, cell + 0.5, cell + 0.5, '#e0b27a');
      }
      const [x, y] = place(dug[dug.length - 1]!);
      rect(c, x + 3, y + 3, cell - 6, cell - 6, '#ffc93c', 8);
      for (const side of [14, 25]) rect(c, x + side, y + 11, 5, 10, ink, 2);
    },
  },
});
