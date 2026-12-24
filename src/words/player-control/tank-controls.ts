import { defineWord } from '../../dictionary/word';
import { rect, hoop, line, shape, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Tank controls',
  summary: 'Left and right turn, up drives',
  meaning:
    'Pressing left or right only turns the character on the spot; pressing up walks the way they face, wherever the camera is. It is slow and deliberate, like driving a tank.',
  ask: 'Use tank controls: left and right rotate the character about 180 degrees per second, up moves forward along their facing, down backs up slowly. Never make directions relative to the camera.',
  right: ['Turning and walking are separate', 'Up always means forward for the character'],
  wrong: ['Moving toward the pressed direction at once', 'Directions changing when the camera cuts'],
  searches:
    'resident evil old school controls rotate in place clunky fixed camera silent hill turn then walk forward car steering',
  confusedWith: ['turn-in-place', 'twin-stick-aiming', 'skid-turn'],
  order: 122,
  picture: {
    kind: 'motion',
    background: '#5b6b4a',
    loop: 4,
    still: 2.4,
    frames: [0.3, 0.9, 1.4, 2.2, 3.3],
    draw(pen, time, on) {
      const { c, ease, clamp } = pen;
      drawTiles(pen);
      const right = time > 0.5 && time < 1.4;
      const up = time > 1.6 && time < 3.4;
      const turned = clamp((time - 0.5) / 0.9);
      const going = clamp((time - 1.6) / 1.8);
      const start: Point = [250, 370];
      let at: Point;
      let facing: number;
      if (on) {
        facing = -Math.PI / 2 + ease(turned) * (Math.PI / 2);
        at = [start[0] + going * 370, start[1]];
      } else {
        facing = up || time > 3.4 ? -Math.PI / 2 : right || time > 1.4 ? 0 : -Math.PI / 2;
        at = [start[0] + turned * 250, start[1] - going * 330];
      }
      line(c, on ? [start, at] : [start, [Math.min(at[0], 500), start[1]], at], 8, '#ffffff80', [2, 18]);
      if (on && right) {
        hoop(c, ...start, 76, 9, '#fff', -Math.PI / 2, facing);
        const [ax, ay] = [start[0] + Math.cos(facing) * 76, start[1] + Math.sin(facing) * 76];
        shape(
          c,
          [
            [ax + 20 * Math.cos(facing + 1.57), ay + 20 * Math.sin(facing + 1.57)],
            [ax + 18 * Math.cos(facing), ay + 18 * Math.sin(facing)],
            [ax - 18 * Math.cos(facing), ay - 18 * Math.sin(facing)],
          ],
          '#fff',
        );
      }
      drawFromAbove(pen, ...at, facing, { size: 48 });
      for (const [kx, ky, a, down] of [
        [120, 60, -Math.PI / 2, up],
        [54, 126, Math.PI, false],
        [120, 126, Math.PI / 2, false],
        [186, 126, 0, right],
      ] as const) {
        rect(c, kx - 30, ky - 26, 60, 60, '#1c2415', 12);
        rect(c, kx - 30, ky - 30 + (down ? 5 : 0), 60, 56, down ? '#ff5a4a' : '#f4f4ec', 12);
        const y = ky - 2 + (down ? 5 : 0);
        shape(
          c,
          [0, 2.3, -2.3].map((turn): Point => [kx + Math.cos(a + turn) * 17, y + Math.sin(a + turn) * 17]),
          down ? '#fff' : '#2b331f',
        );
      }
    },
  },
});
