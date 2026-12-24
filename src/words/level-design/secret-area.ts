import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, line, plan, chest, type Point } from '../../pictures/sketch';
import { drawFromAbove } from '../../pictures/top-down';

export default defineWord({
  name: 'Secret area',
  summary: 'Hidden room behind a hint',
  meaning:
    'An optional place with a reward, hidden behind something slightly odd: a cracked wall, a gap in the trees, a waterfall. Finding it feels like outsmarting the game.',
  ask: 'Add a secret area: hide an optional room behind a subtle but visible hint, such as a cracked wall that breaks, and put a real reward inside. Never hide anything required.',
  right: ['A small hint gives it away once you look', 'The reward is worth the search'],
  wrong: ['No hint at all, so only a guide would find it', 'Something you need to finish the game'],
  searches:
    'hidden room fake wall cracked wall bomb easter egg illusory wall behind waterfall exploration reward zelda',
  confusedWith: ['gated-area', 'branching-paths', 'dithered-fade'],
  order: 150,
  picture: {
    kind: 'motion',
    background: '#2a3a30',
    loop: 4.6,
    still: 2.9,
    frames: [0.3, 1.2, 1.9, 2.8, 4],
    draw(pen, time, on) {
      const { c, ease, mix, clamp } = pen;
      const broken = on && time > 1.7;
      plan(c, [[-300, 200, 700, 130]], '#93a58c', '#16201a');
      if (broken) {
        plan(c, [[460, 130, 240, 260]], '#d8c27a', '#16201a');
        rect(c, 396, 205, 80, 120, '#d8c27a');
        chest(c, 600, 300, 100, ease((time - 3.3) / 0.4));
        const age = time - 1.7;
        for (let i = 0; i < 12; i++) {
          const a = scatter(i) * 6.3;
          const far = 90 * (1 - Math.exp(-age * 5));
          rect(
            c,
            424 + Math.cos(a) * far - 12,
            262 + Math.sin(a) * far - 10,
            14 + scatter(i + 9) * 16,
            20,
            '#5f6f5c',
            4,
          );
        }
      } else {
        rect(c, 400, 186, 700, 158, '#16201a');
        rect(c, 398, 200, 20, 130, '#4d5e4d');
        if (on)
          for (const crack of [
            [
              [418, 214],
              [404, 240],
              [416, 262],
              [400, 290],
              [412, 318],
            ],
            [
              [416, 262],
              [402, 262],
            ],
          ] as Point[][])
            line(c, crack, 6, '#e6f0d8');
      }
      const hits = time > 0.9 && time < 1.7;
      let x = mix(40, 345, clamp(time / 0.9));
      if (hits) x = 345 + Math.max(0, Math.sin((time - 0.9) * 15.7)) * 22;
      if (time >= 1.7)
        x = on ? mix(345, 520, ease((time - 2.1) / 0.9)) : mix(345, 40, ease((time - 1.9) / 1.6));
      drawFromAbove(pen, x, 265, !on && time > 1.9 ? Math.PI : 0, { size: 32 });
    },
  },
});
