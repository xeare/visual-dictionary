import { defineWord } from '../../dictionary/word';
import { rect, line, hop, type Point } from '../../pictures/sketch';

export default defineWord({
  name: 'Wind zone',
  summary: 'Air that pushes you along',
  meaning:
    'An area where moving air pushes everything in it: a column that lifts you, or a gust that shoves you sideways. Streaks show where it is and which way it blows.',
  ask: 'Add a wind zone: a constant push inside a clear area, fading at its edges, with moving streaks showing its direction and strength. It should lift the player gently, not throw them.',
  right: ['Streaks show the direction before you enter', 'The push fades in and out at the edges'],
  wrong: ['An unseen force that shoves you', 'A sudden throw (that is a bounce pad)'],
  searches:
    'updraft air vent fan blows upward gust floating column lift push current breeze hover wind tunnel',
  confusedWith: ['bounce-pad', 'wind-sway', 'glide'],
  order: 130,
  picture: {
    kind: 'motion',
    background: '#6fa8dc',
    loop: 4,
    still: 1.9,
    frames: [0.3, 0.9, 1.5, 2.2, 3.4],
    draw({ c, block, ease, mix, clamp }, time, on) {
      rect(c, -900, 420, 1130, 900, '#2a4a7c');
      rect(c, 530, 260, 1500, 1200, '#2a4a7c');
      rect(c, 230, 500, 300, 900, '#1b3158');
      rect(c, 280, 486, 200, 20, '#c9d6e6', 8);
      for (let i = 0; i < 5; i++) rect(c, 294 + i * 38, 480, 20, 12, '#7f93b0', 3);
      if (on)
        for (let i = 0; i < 16; i++) {
          const y = 480 - ((time * 330 + i * 137) % 620);
          const x = 272 + ((i * 67) % 216);
          c.globalAlpha = 0.75 * clamp((480 - y) / 90) * clamp((y + 110) / 120);
          line(
            c,
            [
              [x, y],
              [x, y + 58],
            ],
            7,
            '#ffffff',
          );
        }
      c.globalAlpha = 1;
      let at: Point = [mix(40, 215, clamp(time / 0.6)), 420];
      if (time > 0.6) {
        const t = time - 0.6;
        if (on) {
          const up = ease(t / 1.6);
          at = [
            mix(215, 380, ease(t / 0.8)),
            420 + 34 * Math.sin(clamp(t / 0.6) * Math.PI) - up * 250 + Math.sin(time * 4) * 8 * up,
          ];
          if (t > 1.7) at = hop([380, 170 + Math.sin(2.3 * 4) * 8], [620, 260], 20, (t - 1.7) / 0.8);
        } else at = [215 + Math.min(t, 0.8) * 190, Math.min(482, 420 - 200 * t + 900 * t * t)];
      }
      block(at[0], at[1], { size: 70 });
    },
  },
});
