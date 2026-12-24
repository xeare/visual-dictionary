import { defineWord } from '../../dictionary/word';
import { disc, line, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Rotating laser',
  summary: 'Deadly beam turns like a clock',
  meaning:
    'A deadly beam that turns around a center point at a steady speed, like a clock hand. You keep moving in the same direction, or slip past when it has gone by.',
  ask: 'Add a rotating laser: a bright beam turning at a constant speed, about 6 seconds per turn, with a slightly smaller hit area than it looks and a clear way to stay ahead of it.',
  right: ['Steady speed, so it can be judged', 'The beam stops at walls'],
  wrong: ['Faster than the player can run at the edge', 'Sudden changes of direction without warning'],
  searches:
    'spinning beam sweeping laser fire bar bowser castle clock hand rotating hazard turret boss attack avoid',
  confusedWith: ['swinging-blade', 'energy-beam', 'bullet-pattern'],
  order: 110,
  picture: {
    kind: 'motion',
    background: '#1c1f3d',
    loop: 6,
    still: 1,
    frames: [0.4, 1.5, 2.6, 3.7, 5],
    draw(pen, time, on) {
      const { c } = pen;
      drawTiles(pen);
      const a = on ? (time / 6) * Math.PI * 2 : -0.6;
      for (let i = 1; on && i < 9; i++) {
        c.globalAlpha = 0.16 * (1 - i / 9);
        line(
          c,
          [
            [380, 260],
            [380 + Math.cos(a - i * 0.045) * 900, 260 + Math.sin(a - i * 0.045) * 900],
          ],
          34,
          '#ff3f6e',
        );
      }
      c.globalAlpha = 1;
      if (on) {
        const end: Point = [380 + Math.cos(a) * 900, 260 + Math.sin(a) * 900];
        line(c, [[380, 260], end], 34, '#ff2f64');
        line(c, [[380, 260], end], 13, '#fff0f4');
      }
      disc(c, 380, 260, 46, '#0c0e20');
      disc(c, 380, 260, 36, '#6d74a8');
      disc(c, 380 + Math.cos(a) * 24, 260 + Math.sin(a) * 24, 14, on ? '#ff2f64' : '#3a3f63');
      const p = on ? a + 1.1 : 0.8;
      drawFromAbove(pen, 380 + Math.cos(p) * 185, 260 + Math.sin(p) * 185, on ? p + Math.PI / 2 : 2.2, {
        size: 34,
      });
    },
  },
});
