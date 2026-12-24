import { defineWord } from '../../dictionary/word';
import { rect, line, shape, along, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Rally point',
  summary: 'New units walk to the flag',
  meaning:
    'You plant a flag, and every new unit a building makes walks there by itself instead of standing at the door.',
  ask: 'Add a rally point: let the player set a flag for a building, draw a line from the building to it while selected, and send each new unit there, spread out around the flag.',
  right: ['Units gather around the flag, not on one spot', 'A line links the building to its flag'],
  wrong: ['A crowd stuck at the door', 'Everyone standing on top of each other'],
  searches:
    'rts barracks flag gather point new units go here waypoint set destination spawned soldiers starcraft assembly',
  confusedWith: ['objective-marker', 'formation-movement', 'spawn-warning'],
  order: 70,
  picture: {
    kind: 'motion',
    background: '#b59a5e',
    loop: 5,
    still: 3.3,
    frames: [0.4, 1.5, 2.6, 3.7, 4.7],
    draw(pen, time, on) {
      const { c } = pen;
      drawTiles(pen);
      const [door, flag]: [Point, Point] = [
        [210, 300],
        [570, 250],
      ];
      if (on) line(c, [door, flag], 7, '#ffffffb0', [3, 20]);
      for (let i = 0; i < 6; i++) {
        const since = time - 0.3 - i * 0.6;
        if (since < 0) continue;
        const a = i * 1.047 + 0.4;
        const goal: Point = on
          ? [flag[0] + Math.cos(a) * 82, flag[1] + 14 + Math.sin(a) * 82]
          : [door[0] + 34 + (i % 3) * 26, door[1] + 14 + ((i * 2) % 3) * 26];
        const [x, y, facing] = along([door, goal], since / (on ? 1.5 : 0.35));
        drawFromAbove(pen, x, y, facing, { size: 25 });
      }
      rect(c, 60, 190, 150, 150, '#0003', 10);
      rect(c, 50, 170, 150, 150, '#8d4a3a', 10);
      rect(c, 62, 182, 126, 126, '#a95c48', 6);
      line(
        c,
        [
          [62, 182],
          [188, 308],
        ],
        6,
        '#8d4a3a',
      );
      line(
        c,
        [
          [188, 182],
          [62, 308],
        ],
        6,
        '#8d4a3a',
      );
      rect(c, 176, 270, 34, 60, '#3d1d15', 4);
      if (on) {
        line(
          c,
          [
            [flag[0], flag[1] + 14],
            [flag[0], flag[1] - 100],
          ],
          9,
          '#f4f4f4',
        );
        const wave = Math.sin(time * 5) * 7;
        shape(
          c,
          [
            [flag[0], flag[1] - 102],
            [flag[0] + 40, flag[1] - 94 + wave],
            [flag[0] + 78, flag[1] - 78 - wave],
            [flag[0], flag[1] - 48],
          ],
          '#3f7fe8',
        );
      }
    },
  },
});
