import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';
import { drawGunner } from '../../pictures/gunner';
import { enemyRed, line, shape } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Piercing shot',
  summary: 'Goes straight through several enemies',
  meaning:
    'The shot does not stop at the first enemy but passes through and hits everyone behind them too. Lining enemies up becomes the clever move.',
  ask: 'Make it a piercing shot: pass through up to 3 enemies in a line, damage each once, lose about a quarter of its strength each time, and still stop at walls.',
  right: ['Every enemy in the line reacts, one after another', 'It still stops at walls'],
  wrong: [
    'It ends in the first enemy',
    'One enemy hit many times by the same shot',
    'Passing through solid walls (that is tunneling)',
  ],
  searches:
    'penetrate goes through enemies line up railgun arrow pierce multiple targets pass through skewer collateral sniper',
  confusedWith: ['ricochet', 'tunneling', 'energy-beam'],
  order: 84,
  picture: {
    kind: 'motion',
    background: '#5b2f4f',
    loop: 2.6,
    still: 0.95,
    frames: [0.35, 0.62, 0.78, 0.95, 1.7],
    draw(pen, time, on) {
      const { c, clamp } = pen;
      drawTiles(pen);
      const fires = 0.45;
      const since = time - fires;
      const xs = [350, 480, 610];
      const far = 230 + Math.max(0, since) * 1150;
      const end = on ? far : Math.min(far, xs[0]! - 20);
      if (since > 0) {
        c.globalAlpha = 1 - clamp((since - 0.7) / 0.4);
        line(
          c,
          [
            [230, 260],
            [end, 260],
          ],
          12,
          '#8df0ff',
        );
        line(
          c,
          [
            [230, 260],
            [end, 260],
          ],
          5,
          '#ffffff',
        );
        c.globalAlpha = 1;
      }
      for (const [i, x] of xs.entries()) {
        const hit = since > 0 && far > x && (on || i === 0);
        const ago = since - (x - 230) / 1150;
        const push = hit ? 18 * Math.exp(-ago * 5) : 0;
        drawFromAbove(pen, x + push, 260, Math.PI, { size: 42, color: enemyRed, hurt: hit });
        if (hit && ago < 0.25) drawBurst(pen, x + 40, 260, 62 - ago * 100, '#ffffff', 11);
      }
      if (since > 0 && end === far && far < 1000)
        shape(
          c,
          [
            [far + 34, 260],
            [far - 14, 240],
            [far - 14, 280],
          ],
          '#ffffff',
        );
      drawGunner(pen, 120, 260, 0, { size: 46, kick: clamp(1 - Math.abs(since - 0.05) / 0.2) });
    },
  },
});
