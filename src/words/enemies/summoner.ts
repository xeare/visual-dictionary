import { defineWord } from '../../dictionary/word';
import { disc, hoop, line, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Summoner',
  summary: 'Calls in smaller helpers',
  meaning:
    'An enemy that hardly fights but keeps bringing in weaker ones. Everyone learns the same lesson: get to the summoner first.',
  ask: 'Add a summoner: it stays at the back, casts for about 1.5 seconds with a visible sign, then brings in 2 or 3 weak helpers, up to a limit. Hitting it interrupts the cast.',
  right: ['You can see which enemy brings the others', 'The cast can be interrupted'],
  wrong: ['Helpers appearing with no visible cause', 'Endless helpers with no limit'],
  searches:
    'necromancer spawns minions calls reinforcements raises skeletons boss adds healer support enemy kill first conjure witch',
  confusedWith: ['spawn-warning', 'swarm-surround', 'magic-circle', 'splitting-enemy'],
  order: 62,
  picture: {
    kind: 'motion',
    background: '#2c2140',
    loop: 4,
    still: 2.1,
    frames: [0.3, 1.1, 1.9, 2.4, 3.5],
    draw(pen, time, on) {
      const { c, ease, clamp } = pen;
      drawTiles(pen);
      const at: Point = [600, 260];
      const cast = on ? clamp((time - 0.4) / 1.3) : 0;
      const comes = 1.75;
      const spots: Point[] = [
        [430, 110],
        [400, 260],
        [430, 410],
      ];
      if (on)
        for (const [i, [x, y]] of spots.entries()) {
          const glow = clamp((time - 0.6) / 0.6) * (1 - clamp((time - 2.5) / 0.4));
          c.globalAlpha = glow;
          disc(c, x, y, 56, '#b45cff40');
          hoop(c, x, y, 52, 7, '#d9a0ff');
          for (let k = 0; k < 3; k++)
            hoop(c, x, y, 36, 6, '#d9a0ff', time * 2 + k * 2.09, time * 2 + k * 2.09 + 1.2);
          c.globalAlpha = 1;
          const up = ease((time - comes - i * 0.08) / 0.25);
          const walk = Math.max(0, time - 2.6) * 75;
          if (up > 0) drawFromAbove(pen, x - walk, y, Math.PI, { size: 28 * up, color: '#7de0a0' });
        }
      if (cast > 0 && time < comes + 0.2) {
        for (let i = 0; i < 9; i++) {
          const a = time * 3 + i * 0.7;
          disc(c, at[0] + Math.cos(a) * 82, at[1] + Math.sin(a) * 82, 5 + cast * 7, '#d9a0ff');
        }
      }
      drawFromAbove(pen, ...at, Math.PI, { size: 52, color: '#b45cff' });
      line(
        c,
        [
          [at[0] - 30, at[1] + 66],
          [at[0] - 110, at[1] + 50],
        ],
        12,
        '#8a5a2c',
      );
      disc(c, at[0] - 114, at[1] + 49, 17, on && cast > 0.1 && time < 2.3 ? '#ffe9ff' : '#7a55a8');
      drawFromAbove(pen, 130, 260, 0, { size: 42 });
    },
  },
});
