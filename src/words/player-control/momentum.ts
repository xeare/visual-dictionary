import { defineWord } from '../../dictionary/word';
import { rect, disc, line, shape, along, type Point } from '../../pictures/sketch';

const hill: Point[] = [
  [-60, 130],
  [60, 140],
  [150, 200],
  [240, 330],
  [330, 410],
  [400, 420],
  [470, 380],
];

export default defineWord({
  name: 'Momentum',
  summary: 'Downhill speed carries you farther',
  meaning:
    'Speed you gain is kept: running downhill makes you faster, and that extra speed throws you farther off the next ramp. The world feels like something you can use.',
  ask: 'Add momentum: speed up on downhill slopes, slow down gently uphill, never cut speed above the normal running maximum at once, and carry it into jumps.',
  right: ['Faster down, slower up', 'A longer jump after a longer run-up'],
  wrong: ['The same speed on every slope', 'Speed vanishing the moment you land'],
  searches:
    'sonic speed keep velocity build up slope ramp launch conserve speed rolling downhill loop fast flow bunny hop',
  confusedWith: ['acceleration', 'wall-run', 'slippery-ice'],
  order: 17,
  picture: {
    kind: 'motion',
    background: '#ffcf87',
    loop: 3.4,
    still: 1.7,
    frames: [0.3, 0.9, 1.3, 1.75, 1.95],
    draw({ c, clamp }, time, on) {
      shape(c, [[-900, 130], ...hill, [470, 1200], [-900, 1200]], '#4f8f8a');
      line(c, hill, 14, '#a6e0c8');
      rect(c, 650, 400, 900, 900, '#4f8f8a');
      rect(c, 650, 400, 900, 14, '#a6e0c8');
      const leaves = on ? 1.35 : 2.1;
      const rolled = clamp(time / leaves);
      const [hx, hy] = along(hill, on ? 0.12 + 0.88 * rolled ** 1.9 : 0.12 + 0.88 * rolled);
      let at: Point = [hx, hy];
      if (time > leaves) {
        const s = time - leaves;
        at = on
          ? [470 + s * 380, Math.min(400, 380 - 300 * s + 640 * s * s)]
          : [470 + s * 95, 380 - 60 * s + 700 * s * s];
      }
      for (let i = 1; on && i < 6; i++) {
        const t = clamp((time - i * 0.055) / leaves);
        if (time < leaves + 0.2 && time > 0.5)
          disc(
            c,
            ...((p) => [p[0], p[1] - 40] as Point)(along(hill, 0.12 + 0.88 * t ** 1.9)),
            34 - i * 3,
            `rgba(232, 80, 58, ${0.3 - i * 0.045})`,
          );
      }
      disc(c, at[0], at[1] - 40, 40, '#e8503a');
      c.save();
      c.translate(at[0], at[1] - 40);
      c.rotate(at[0] / 40);
      line(
        c,
        [
          [-24, 0],
          [24, 0],
        ],
        11,
        '#fff',
      );
      line(
        c,
        [
          [0, -24],
          [0, 24],
        ],
        11,
        '#fff',
      );
      c.restore();
    },
  },
});
