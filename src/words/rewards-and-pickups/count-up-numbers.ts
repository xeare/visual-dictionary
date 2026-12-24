import { defineWord } from '../../dictionary/word';
import { rect, write } from '../../pictures/sketch';

export default defineWord({
  name: 'Count-up numbers',
  summary: 'Score rolls up to its total',
  meaning:
    'Instead of appearing at once, a number races up from zero and slows as it reaches the final amount, which lands with a little bump. You feel how large it is.',
  ask: 'Add count-up numbers: roll the score from zero to its final value in about a second, slowing at the end, then finish with a small bump. A tap skips to the end.',
  right: ['Fast at first, slow near the end', 'Digits keep the same width so nothing wobbles'],
  wrong: [
    'The number simply appears',
    'It takes so long that players wait for it',
    'The text shakes sideways as digits change',
  ],
  searches:
    'score tally rolling counter ticking up results screen odometer animated number slot total points end of level',
  confusedWith: ['coin-fly-to-counter', 'floating-damage-numbers', 'ease-out', 'combo-counter'],
  order: 60,
  picture: {
    kind: 'motion',
    background: '#b8325a',
    loop: 3,
    still: 0.7,
    frames: [0.1, 0.4, 0.7, 1.1, 1.9],
    draw({ c, clamp }, time, on) {
      const total = 12480;
      const t = clamp((time - 0.1) / 1.3);
      const eased = 1 - (1 - t) ** 3;
      const shown = on ? Math.round(total * eased) : time > 0.1 ? total : 0;
      const bump = on ? Math.exp(-Math.max(0, time - 1.4) * 9) * (time > 1.4 ? 1 : 0) : 0;
      rect(c, 80, 90, 600, 340, '#7d1b3c', 34);
      write(c, 'SCORE', 380, 160, 54, '#ffc2d3');
      c.save();
      c.translate(380, 270);
      c.scale(1 + bump * 0.18, 1 + bump * 0.18);
      const digits = shown.toLocaleString('en-US');
      const widths = [...digits].map((digit) => (digit === ',' ? 34 : 76));
      let left = -widths.reduce((sum, w) => sum + w, 0) / 2;
      for (const [i, digit] of [...digits].entries()) {
        write(c, digit, left + widths[i]! / 2, 0, 124, bump > 0.1 ? '#ffe45c' : '#fff');
        left += widths[i]!;
      }
      c.restore();
      rect(c, 150, 366, 460, 26, '#4a0c22', 13);
      rect(c, 150, 366, Math.max(26, 460 * (shown / total)), 26, '#ffe45c', 13);
    },
  },
});
