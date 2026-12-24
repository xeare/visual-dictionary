import { defineWord } from '../../dictionary/word';
import { disc, hoop, write, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Hearing radius',
  summary: 'Noise ring that alerts guards',
  meaning:
    'Every sound you make reaches a certain distance: running is loud, sneaking is quiet. A guard inside that circle turns to look, even without seeing you.',
  ask: 'Add a hearing radius: give each action a noise distance, for example 2 meters sneaking and 10 running, make enemies inside it look at the source, and show it as a ring.',
  right: ['The ring grows with speed', 'Guards turn toward the noise before they see you'],
  wrong: ['Guards ignoring someone sprinting behind them', 'Being heard while standing still'],
  searches:
    'sound detection footsteps noise loud running sneaking stealth guards hear me noise meter last of us listen circle',
  confusedWith: ['vision-cone', 'alert-icon', 'last-known-position'],
  order: 71,
  picture: {
    kind: 'motion',
    background: '#3a5a5e',
    loop: 4.4,
    still: 2.6,
    frames: [0.4, 1.2, 2.1, 2.7, 3.7],
    draw(pen, time, on) {
      const { c, ease, mix } = pen;
      drawTiles(pen);
      const runs = 1.9;
      const x = time < runs ? 90 + time * 65 : 213 + Math.min(1, (time - runs) / 1.5) * 210;
      const y = 390;
      const loud = time > runs && time < runs + 1.5;
      const guard: Point = [560, 170];
      const reach = loud ? 285 : time < runs ? 78 : 0;
      if (on && reach)
        for (let i = 0; i < 3; i++) {
          const p = (time * (loud ? 1.3 : 0.8) + i / 3) % 1;
          hoop(c, x, y, reach * p, loud ? 9 : 5, `rgba(255, 255, 255, ${0.75 * (1 - p)})`);
        }
      if (on && reach) disc(c, x, y, reach, loud ? '#ff7a4a38' : '#ffffff20');
      const heard = on && time > runs + 0.4;
      const turn = heard ? ease((time - runs - 0.4) / 0.25) : 0;
      const toward = Math.atan2(y - guard[1], x - guard[0]);
      const facing = mix(-0.5, toward, turn);
      drawFromAbove(pen, ...guard, facing, { size: 46, color: '#b45be0' });
      if (heard && time < 4) write(c, '!', guard[0], guard[1] - 84, 76, '#ffe066', { edge: true });
      const steps = loud ? 0.12 : 0.26;
      for (let i = 1; i < 5; i++) {
        const back = x - i * (loud ? 34 : 22);
        if (back > 60) disc(c, back - 20, y + (i % 2 ? 14 : -14), 7, `rgba(255, 255, 255, ${0.5 - i * 0.1})`);
      }
      drawFromAbove(pen, x + Math.sin(time / steps) * 1.5, y, 0, { size: 38 });
      write(c, loud ? 'running' : time < runs ? 'sneaking' : 'still', x, y + 78, 36);
    },
  },
});
