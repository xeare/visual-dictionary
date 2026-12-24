import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';
import { rect, disc, hoop, line, write } from '../../pictures/sketch';

export default defineWord({
  name: 'Tunneling',
  summary: 'Fast things pass straight through walls',
  meaning:
    'The game checks for collisions only at moments in time. A fast ball can be in front of a thin wall at one moment and behind it the next, so nobody notices it ever touched.',
  ask: 'Fix the tunneling: use continuous collision detection, sweeping the shape along its whole path each step, or take smaller steps for fast objects. The "with" picture shows the problem.',
  right: [
    'After the fix, the fastest shot still stops at a thin wall',
    'The ball stops at the surface, not inside it',
  ],
  wrong: ['A ball beyond a wall it never hit', 'Something stuck halfway through (that is clipping)'],
  searches:
    'bullet goes through wall fast object passes through collision missed falls through floor ccd continuous thin walls physics',
  confusedWith: ['clipping', 'bullet-tracer', 'piercing-shot'],
  order: 40,
  picture: {
    kind: 'motion',
    background: '#c9a0c9',
    loop: 3,
    still: 1.2,
    frames: [0.3, 0.7, 0.9, 1.1, 2.4],
    draw(pen, time, on) {
      const { c } = pen;
      rect(c, -900, 420, 3000, 900, '#6d4470');
      const spots = [80, 270, 460, 650, 840];
      const starts = 0.5;
      const step = Math.max(0, Math.floor((time - starts) / 0.2));
      const wall = 372;
      rect(c, wall - 10, 130, 20, 290, '#3c2340', 4);
      const free = 80 + Math.max(0, time - starts) * 950;
      const x = on ? spots[Math.min(step, 4)]! : Math.min(free, wall - 48);
      for (let i = 0; i < 4; i++) {
        if (step < i || time < starts || (!on && i > 1)) continue;
        hoop(c, spots[i]!, 300, 37, 5, '#ffffffc0');
        if (on) write(c, String(i + 1), spots[i]!, 365, 34);
      }
      if (time > starts)
        line(
          c,
          [
            [80, 300],
            [Math.min(x, 900), 300],
          ],
          5,
          '#ffffffa0',
          [3, 14],
        );
      if (!on && x >= wall - 48 && time < 1.05) drawBurst(pen, wall - 12, 300, 56);
      disc(c, x, 300, 37, '#ffc93c');
      disc(c, x + 10, 288, 10, '#fff2c0');
    },
  },
});
