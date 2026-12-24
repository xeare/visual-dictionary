import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { enemyRed, disc, line, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

const foes: Point[] = [
  [330, 330],
  [440, 160],
  [560, 290],
  [670, 130],
  [690, 450],
];

export default defineWord({
  name: 'Chain lightning',
  summary: 'Bolt jumps from enemy to enemy',
  meaning:
    'The bolt hits one enemy, then leaps to the nearest one, and the next, a little weaker each time. It rewards you for catching enemies close together.',
  ask: 'Add chain lightning: after the first hit, jump to the nearest enemy not yet hit within range, about 80 ms per jump, up to 5 targets, thinner and about 20 percent weaker each time.',
  right: ['The jumps come one after another', 'It never hits the same enemy twice in one cast'],
  wrong: [
    'Everyone hit in the same instant',
    'One bolt between two points and nothing more (that is a lightning arc)',
  ],
  searches:
    'electricity spreads bounces between targets tesla arc jump multiple enemies diablo sorcerer spell zap group bolt',
  confusedWith: ['lightning-arc', 'electrocution', 'ricochet'],
  order: 86,
  picture: {
    kind: 'motion',
    background: '#1f2547',
    loop: 2.6,
    still: 0.95,
    frames: [0.4, 0.6, 0.75, 0.95, 1.8],
    draw(pen, time, on) {
      const { c, clamp } = pen;
      drawTiles(pen);
      const fires = 0.5;
      const hop1 = 0.11;
      const from: Point = [120, 260];
      const chain: Point[] = [[170, 270], ...foes];
      const reached = time < fires ? 0 : on ? Math.min(5, Math.floor((time - fires) / hop1) + 1) : 1;
      const fade = 1 - clamp((time - 1.35) / 0.3);
      if (reached && fade > 0)
        for (let i = 0; i < reached; i++) {
          const [a, b] = [chain[i]!, chain[i + 1]!];
          const n = 9;
          const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
          const long = Math.hypot(dx, dy);
          const bolt = Array.from({ length: n + 1 }, (_, k): Point => {
            const off = k === 0 || k === n ? 0 : (scatter(k + i * 20 + Math.floor(time * 11) * 7) - 0.5) * 46;
            return [a[0] + (dx * k) / n - (dy / long) * off, a[1] + (dy * k) / n + (dx / long) * off];
          });
          c.globalAlpha = fade;
          line(c, bolt, 20 - i * 2.4, '#6f8dff70');
          line(c, bolt, 9 - i * 1.1, '#e4ecff');
          c.globalAlpha = 1;
        }
      for (const [i, [x, y]] of foes.entries()) {
        const hit = i < reached;
        if (hit && fade > 0) disc(c, x, y, 58, `rgba(140, 165, 255, ${0.4 * fade})`);
        drawFromAbove(pen, x, y, Math.atan2(from[1] - y, from[0] - x), {
          size: 36,
          color: enemyRed,
          hurt: hit,
        });
      }
      drawFromAbove(pen, ...from, 0.1, { size: 42, held: 40, swing: -0.6 });
    },
  },
});
