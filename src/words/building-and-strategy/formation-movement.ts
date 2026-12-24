import { defineWord } from '../../dictionary/word';
import { line, along, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

const path: Point[] = [
  [90, 400],
  [330, 400],
  [430, 380],
  [490, 300],
  [510, 200],
  [520, 80],
];
const speeds = [1.25, 0.8, 1.1, 0.9, 1.35, 0.72, 1, 1.18, 0.86];

export default defineWord({
  name: 'Formation movement',
  summary: 'A group keeps its shape',
  meaning:
    'A squad moves as one block: each member keeps a place in the pattern, slower ones set the pace, and the shape turns with the direction of travel.',
  ask: "Add formation movement: give each unit a slot relative to a shared leader point, move the group at the slowest unit's speed, and turn the slots smoothly. Loosen up in narrow gaps.",
  right: ['Rows stay rows, even around a corner', 'Everyone arrives together'],
  wrong: [
    'A long ragged string of units',
    'Everyone fighting for the same spot',
    'A loose, living swarm (that is flocking)',
  ],
  searches:
    'squad marching ranks rows army units clump together total war soldiers line up group keep positions wedge',
  confusedWith: ['flocking', 'rally-point', 'marquee-selection'],
  order: 80,
  picture: {
    kind: 'motion',
    background: '#6a7f4f',
    loop: 4.6,
    still: 2.3,
    frames: [0.3, 1.3, 2.3, 3.2, 4.2],
    draw(pen, time, on) {
      const { c, ease, mix, clamp } = pen;
      drawTiles(pen);
      line(c, path, 6, '#ffffff55', [3, 20]);
      for (const [i, speed] of speeds.entries()) {
        const [row, column] = [Math.floor(i / 3) - 1, (i % 3) - 1];
        if (on) {
          const part = time / 4.4;
          const [x, y] = along(path, part);
          const [bx, by] = along(path, part - 0.07);
          const [ax, ay] = along(path, part + 0.07);
          const facing = Math.atan2(ay - by, ax - bx);
          const [f, s] = [-row * 62, column * 62];
          drawFromAbove(
            pen,
            x + Math.cos(facing) * f - Math.sin(facing) * s,
            y + Math.sin(facing) * f + Math.cos(facing) * s,
            facing,
            { size: 24 },
          );
        } else {
          const [sx, sy] = [90 - row * 62, 400 + column * 62];
          const part = clamp((time / 4.4) * speed);
          const [x, y, facing] = along(path, part);
          const keep = 1 - ease(part / 0.35);
          drawFromAbove(pen, mix(x, sx + x - 90, keep), mix(y + ((i * 5) % 3) * 9, sy, keep), facing, {
            size: 24,
          });
        }
      }
    },
  },
});
