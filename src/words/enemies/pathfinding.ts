import { defineWord } from '../../dictionary/word';
import { enemyRed, rect, line, write, along, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

const route: Point[] = [
  [120, 260],
  [235, 110],
  [300, 72],
  [470, 70],
  [545, 130],
  [610, 250],
];

export default defineWord({
  name: 'Pathfinding',
  summary: 'Finds the way around the walls',
  meaning:
    'The enemy works out a route through doors and around walls to reach you, instead of walking straight at you and getting stuck on the first corner.',
  ask: 'Add pathfinding: search the walkable area for the shortest route to the target, for example with A*, smooth the corners, and update a few times per second as the target moves.',
  right: ['They walk around the wall, close to its corners', 'They find another way when a door closes'],
  wrong: ['Pushing against a wall forever', 'Walking through walls', 'Long detours in the wrong direction'],
  searches:
    'enemy stuck on wall a star navmesh route around obstacles ai walks into corner find path maze navigation',
  confusedWith: ['obstacle-avoidance', 'patrol-path', 'path-following'],
  order: 77,
  picture: {
    kind: 'motion',
    background: '#59614f',
    loop: 4.4,
    still: 2.2,
    frames: [0.3, 1.2, 2.2, 3.1, 4],
    draw(pen, time, on) {
      const { c, clamp } = pen;
      drawTiles(pen);
      const wall = '#23281f';
      for (const [x, y, w, h] of [
        [400, 130, 60, 270],
        [240, 350, 220, 60],
      ] as const) {
        rect(c, x + 6, y + 10, w, h, '#0003', 8);
        rect(c, x, y, w, h, wall, 8);
      }
      rect(c, 300, 130, 160, 56, wall, 8);
      const player: Point = [640, 270];
      const t = clamp((time - 0.3) / 3.4);
      if (on) line(c, route, 8, '#ffffffb0', [2, 18]);
      const [x, y, facing] = on
        ? along(route, t)
        : along(
            [
              [120, 260],
              [352, 264],
            ],
            t * 2.6,
          );
      const stuck = !on && t * 2.6 > 1;
      drawFromAbove(pen, ...player, Math.PI, { size: 38 });
      drawFromAbove(pen, x + (stuck ? Math.sin(time * 14) * 4 : 0), y, on ? facing : 0, {
        size: 38,
        color: enemyRed,
      });
      if (stuck) write(c, '?', x, y - 70, 58, '#fff', { edge: true });
    },
  },
});
