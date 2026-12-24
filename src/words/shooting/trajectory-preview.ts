import { defineWord } from '../../dictionary/word';
import { stances, drawFighter, drawBurst } from '../../pictures/fight';
import { enemyRed, rect, disc, type Point } from '../../pictures/sketch';

export default defineWord({
  name: 'Trajectory preview',
  summary: 'Dotted arc shows where it lands',
  meaning:
    'Before you throw, a dotted curve shows the path the object will take and a mark shows where it will land. You can aim over a wall without guessing.',
  ask: 'Add a trajectory preview: while aiming, simulate the throw with its real speed and gravity, and draw a dotted arc and landing mark that update live. The throw must follow it exactly.',
  right: ['The throw follows the dots exactly', 'The arc stops at the first thing it hits'],
  wrong: [
    'The object lands somewhere else than shown',
    'A straight line for something that falls in a curve',
  ],
  searches:
    'grenade arc throw aim dotted line angry birds predict path parabola landing spot indicator lob basketball',
  confusedWith: ['skillshot-indicator', 'arcs', 'leading-the-target', 'laser-sight'],
  order: 102,
  picture: {
    kind: 'motion',
    background: '#dba44a',
    loop: 3.6,
    still: 1.2,
    frames: [0.3, 0.8, 1.3, 2, 2.5],
    draw(pen, time, on) {
      const { c, block, ease, mix } = pen;
      rect(c, -900, 440, 3000, 900, '#6e4620');
      rect(c, 360, 250, 60, 190, '#8d5a2a', 6);
      block(620, 440, { size: 80, color: enemyRed });
      const throws = 1.6;
      const aim = mix(0.9, 1.09, ease((Math.min(time, throws) - 0.2) / 1.1));
      const [sx, sy, v, g] = [190, 330, 760, 1150];
      const at = (t: number): Point => [
        sx + Math.cos(aim) * v * t,
        sy - Math.sin(aim) * v * t + 0.5 * g * t * t,
      ];
      const ends = (() => {
        for (let t = 0; t < 3; t += 0.01) {
          const [x, y] = at(t);
          if (y > 424 || (x > 345 && x < 435 && y > 236) || (x > 580 && x < 660 && y > 356)) return t;
        }
        return 3;
      })();
      if (on) {
        const gone = time > throws ? time - throws : 0;
        for (let t = 0.07; t < ends; t += 0.062) if (t > gone) disc(c, ...at(t), 9, '#fff');
        const [lx, ly] = at(ends);
        c.strokeStyle = '#fff';
        c.lineWidth = 8;
        c.beginPath();
        c.ellipse(lx, ly + 10, 48, 14, 0, 0, 7);
        c.stroke();
      }
      const swing = time > throws ? Math.exp(-(time - throws) * 7) : 0;
      drawFighter(
        pen,
        140,
        440,
        {
          ...stances.guard,
          lean: 0.05 + swing * 0.3,
          hands: [time > throws ? [70, 20 + swing * 20] : [18, 44], [50, 10]],
        },
        { size: 0.8, sword: 0 },
      );
      const since = time - throws;
      const [bx, by] = since < 0 ? at(0) : at(Math.min(since, ends));
      if (since < ends + 0.3) disc(c, since < 0 ? 168 : bx, since < 0 ? 262 : by, 20, '#2b3a24');
      if (since > ends + 0.02 && since < ends + 0.35)
        drawBurst(pen, bx, by, 110 - (since - ends) * 120, '#ff7a3c', 11);
    },
  },
});
