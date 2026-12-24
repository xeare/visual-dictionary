import { defineWord } from '../../dictionary/word';
import { rect, disc, line, type Point } from '../../pictures/sketch';

export default defineWord({
  name: 'Glide',
  summary: 'Floats far on a wing',
  meaning:
    'Opening a wing, cape or parachute in midair turns a fall into a long, slow slope, so you can cross gaps and pick where to land.',
  ask: 'Add a glide: holding jump while falling opens a glider, limits falling to about 15 percent of normal speed, keeps forward speed, tilts into turns, and ends on release or landing.',
  right: ['Slow down and fast forward', 'The glider opens with a small upward tug'],
  wrong: ['Falling straight down slowly', 'Rising without wind', 'No visible reason for the slow fall'],
  searches:
    'paraglider breath of the wild float hang glider parachute cape wingsuit slow fall flying squirrel hover long jump',
  confusedWith: ['fall-gravity', 'wind-zone', 'apex-hang-time'],
  order: 112,
  picture: {
    kind: 'motion',
    background: '#7cc7e0',
    loop: 4,
    still: 1.8,
    frames: [0.4, 0.95, 1.8, 2.7, 3.7],
    draw({ c, block, ease, mix, clamp }, time, on) {
      for (const [x, y, r] of [
        [120, 90, 44],
        [170, 100, 34],
        [560, 60, 40],
        [610, 72, 30],
      ] as const)
        disc(c, x, y, r, '#ffffffb0');
      rect(c, -900, 170, 1060, 1200, '#3e6b57');
      rect(c, 640, 400, 1200, 900, '#3e6b57');
      rect(c, 160, 520, 480, 900, '#2f8fb8');
      const jump = 0.5;
      const path = (t: number): Point => {
        const s = t - jump;
        if (s < 0) return [mix(20, 140, clamp(t / jump)), 170];
        const fallen = (u: number) => -330 * u + 900 * u * u;
        if (!on || s < 0.42) return [140 + s * 190, 170 + fallen(s)];
        const g = s - 0.42;
        return [
          140 + 0.42 * 190 + g * 190,
          Math.min(400, 170 + fallen(0.42) - 24 * Math.sin(clamp(g / 0.35) * Math.PI) + g * 82),
        ];
      };
      const [x, y] = path(time);
      line(
        c,
        Array.from({ length: 60 }, (_, i): Point => {
          const [px, py] = path(jump + i * 0.055);
          return [px, py - 36];
        }).filter(([, py]) => py < 520),
        6,
        '#ffffff90',
        [2, 16],
      );
      const open = on ? ease((time - jump - 0.4) / 0.14) : 0;
      const landed = x > 640 && y >= 400;
      block(x, y, { size: 72 });
      if (open > 0 && !landed) {
        line(
          c,
          [
            [x - 24, y - 66],
            [x - 60 * open, y - 128],
          ],
          5,
          '#5b2f1c',
        );
        line(
          c,
          [
            [x + 24, y - 66],
            [x + 60 * open, y - 128],
          ],
          5,
          '#5b2f1c',
        );
        c.fillStyle = '#e8503a';
        c.beginPath();
        c.moveTo(x - 98 * open, y - 112);
        c.quadraticCurveTo(x, y - 206, x + 98 * open, y - 112);
        c.quadraticCurveTo(x, y - 146, x - 98 * open, y - 112);
        c.fill();
      }
    },
  },
});
