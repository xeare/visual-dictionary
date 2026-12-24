import { defineWord } from '../../dictionary/word';
import { enemyRed, disc, hoop, plan, type Point } from '../../pictures/sketch';
import { drawFromAbove } from '../../pictures/top-down';

export default defineWord({
  name: 'Arena',
  summary: 'Open room made for a fight',
  meaning:
    'A wide, closed-off space built for one fight, with room to dodge, cover to hide behind and nothing to trip over. The doors often lock until the fight is won.',
  ask: 'Make this fight an arena: a wide open room with a few cover pieces, clear edges and room to circle the enemy. Lock the exits when it starts and open them when it ends.',
  right: ['Room to run all the way around the enemy', 'A clear start and end to the fight'],
  wrong: ['Fighting in a corridor with no way to dodge', 'A huge empty floor with no cover or shape'],
  searches:
    'boss room battle area combat space colosseum circle locked doors fight room encounter dodge space too cramped',
  confusedWith: ['chokepoint', 'safe-room', 'boss-phase-change'],
  order: 70,
  picture: {
    kind: 'motion',
    background: '#46281f',
    loop: 5,
    still: 1.6,
    frames: [0.2, 1.1, 2, 3, 4.2],
    draw(pen, time, on) {
      const { c } = pen;
      if (on) {
        disc(c, 380, 260, 268, '#1f0f0b');
        disc(c, 380, 260, 252, '#d5a878');
        hoop(c, 380, 260, 180, 8, '#b98a5c');
        for (const a of [0.8, 2.35, 3.95, 5.5]) {
          disc(c, 386 + Math.cos(a) * 185, 268 + Math.sin(a) * 185, 27, '#0004');
          disc(c, 380 + Math.cos(a) * 185, 260 + Math.sin(a) * 185, 27, '#7a4a35');
          disc(c, 380 + Math.cos(a) * 185, 260 + Math.sin(a) * 185, 17, '#96604a');
        }
      } else plan(c, [[-200, 200, 1200, 120]], '#d5a878', '#1f0f0b');
      const a = time * 1.2566 + 2.6;
      const boss: Point = [380, 260];
      const x = on ? 380 + Math.cos(a) * 130 : 190 + Math.sin(time * 2.5) * 20;
      const y = on ? 260 + Math.sin(a) * 130 : 260;
      const toPlayer = Math.atan2(y - boss[1], x - boss[0]);
      if (on) hoop(c, 380, 260, 130, 5, '#ffffff66', a - 1.5, a);
      drawFromAbove(pen, ...boss, toPlayer, { size: 56, color: enemyRed });
      drawFromAbove(pen, x, y, toPlayer + Math.PI, { size: 30, held: 40, swing: 0.3 });
    },
  },
});
