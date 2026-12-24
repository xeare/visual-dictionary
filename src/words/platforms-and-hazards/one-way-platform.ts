import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';
import { rect, shape } from '../../pictures/sketch';

export default defineWord({
  name: 'One-way platform',
  summary: 'Jump up through, land on top',
  meaning:
    'A thin floor that lets you pass from below but holds you from above. You can jump straight up through it and land on it without going around.',
  ask: 'Make it a one-way platform: ignore collision while the player moves upward or is still inside it, hold them when they fall from above, and drop through on down plus jump.',
  right: ['Passing upward without any bump', 'A firm landing on top'],
  wrong: [
    'Hitting your head on the underside',
    'Snapping to the top while only halfway through',
    'Falling back through it',
  ],
  searches:
    'semi solid platform jump through platform pass through cloud platform drop through down jump smash bros bonk head',
  confusedWith: ['moving-platform', 'one-way-drop', 'ladder'],
  order: 20,
  picture: {
    kind: 'motion',
    background: '#7a5fc0',
    loop: 2.8,
    still: 0.75,
    frames: [0.2, 0.56, 0.75, 1, 1.6],
    draw(pen, time, on) {
      const { c, block, clamp } = pen;
      const [low, high] = [450, 250];
      rect(c, -900, low, 3000, 900, '#35246b');
      rect(c, 210, high, 340, 22, '#f5e6ff', 8);
      if (on)
        for (const x of [270, 380, 490])
          shape(
            c,
            [
              [x - 18, high + 52],
              [x, high + 34],
              [x + 18, high + 52],
            ],
            '#ffffff80',
          );
      const up = (t: number) => low - 760 * t + 900 * t * t;
      const t = clamp((time - 0.35) / 1.7) * 1.7;
      let y = up(t);
      if (on && t > 0.5) y = Math.min(y, high);
      if (on && time > 1.3) y = high;
      if (!on) {
        const bonk = 0.172;
        if (t > bonk) y = Math.min(low, up(bonk) + 700 * (t - bonk) ** 2 + 40 * (t - bonk));
      }
      if (on && time > 0.35)
        for (let i = 1; i < 6; i++) {
          const past = t - i * 0.07;
          if (past > 0 && t < 0.62) block(380, up(past), { size: 74, alpha: 0.16 });
        }
      block(380, y, { size: 74 });
      if (!on && time > 0.52 && time < 0.78) drawBurst(pen, 380, high + 26, 46);
    },
  },
});
