import { defineWord } from '../../dictionary/word';
import { stances, drawFighter } from '../../pictures/fight';
import { rect, disc, runningStance, type Point } from '../../pictures/sketch';

export default defineWord({
  name: 'Wall run',
  summary: 'Runs sideways along a wall',
  meaning:
    'With enough speed, the character runs along a wall beside them, feet on the wall and body tilted away, crossing a gap in a shallow arc before gravity wins.',
  ask: 'Add a wall run: jumping at a wall at speed lets the player run along it for about 1 second in a shallow arc, tilted 15 to 20 degrees away from it.',
  right: ['Feet touch the wall and leave dust', 'A gentle arc up, then down'],
  wrong: ['Sliding along the wall in a standing pose', 'Running on it forever'],
  searches:
    "titanfall mirror's edge prince of persia run on walls parkour cross gap sideways gravity defying lucio",
  confusedWith: ['wall-jump', 'wall-slide', 'momentum'],
  order: 77,
  picture: {
    kind: 'motion',
    background: '#c7b299',
    loop: 3,
    still: 1.35,
    frames: [0.35, 0.8, 1.3, 1.8, 2.7],
    draw(pen, time, on) {
      const { c, clamp } = pen;
      const [start, end] = [0.65, 2.05];
      rect(c, -900, -300, 3000, 730, '#a98f73');
      for (let i = -1; i < 9; i++)
        for (let j = 0; j < 7; j++) rect(c, i * 120 + (j % 2) * 60 + 4, j * 72 - 72, 112, 64, '#b59c80', 4);
      rect(c, -900, 430, 1070, 900, '#5a4634');
      rect(c, 600, 430, 1300, 900, '#5a4634');
      rect(c, 170, 430, 430, 900, '#2b2018');
      const part = (time - start) / (end - start);
      let at: Point = [30 + time * 215, 430];
      let tilt = 0;
      if (time > start) {
        if (on) {
          at = [170 + clamp(part) * 430, 430 - Math.sin(clamp(part) * Math.PI) * 130];
          tilt = -0.32 * Math.sin(clamp(part) * Math.PI);
          if (part > 1) at = [600 + (time - end) * 200, 430];
        } else {
          const s = time - start;
          at = [170 + s * 215, 430 - 330 * s + 760 * s * s];
        }
      }
      if (on && time > start)
        for (let i = 0; i < 9; i++) {
          const p = (i + 0.5) / 9;
          if (p > part) continue;
          const [fx, fy] = [170 + p * 430, 430 - Math.sin(p * Math.PI) * 130];
          c.fillStyle = '#6b5440';
          c.beginPath();
          c.ellipse(fx, fy - 4, 15, 7, -0.3, 0, 7);
          c.fill();
          if (part - p < 0.2) disc(c, fx - 14, fy - 16, 12, '#fff4e080');
        }
      c.save();
      c.translate(at[0], at[1]);
      c.rotate(tilt);
      drawFighter(pen, 0, 0, !on && time > start ? stances.jump : runningStance(time * 2.1), {
        size: 0.7,
        sword: 0,
      });
      c.restore();
    },
  },
});
