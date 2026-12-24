import { defineWord } from '../../dictionary/word';
import { stances, drawFighter } from '../../pictures/fight';
import { rect, disc, line, shape, runningStance, type Point } from '../../pictures/sketch';

export default defineWord({
  name: 'Zipline',
  summary: 'Slide across on a cable',
  meaning:
    'A cable stretched between a high point and a low one. You hang from it and slide down, gaining speed, for a fast and safe trip across.',
  ask: 'Add a zipline: the player hangs by the hands below the cable, speeds up along the slope, the cable sags at their weight, the body swings back slightly, and they drop off at the end.',
  right: ['Hands stay on the cable', 'The cable bends where the player hangs', 'Speed builds up on the way'],
  wrong: [
    'Standing on the cable',
    'A constant slow speed like an elevator',
    'A perfectly straight cable under load',
  ],
  searches: 'zip line rope slide cable hang flying fox wire ride down cross canyon fast travel just cause',
  confusedWith: ['grapple-swing', 'ladder', 'path-following'],
  order: 70,
  picture: {
    kind: 'motion',
    background: '#e0a558',
    loop: 3.4,
    still: 1.5,
    frames: [0.2, 0.8, 1.4, 1.9, 2.9],
    draw(pen, time, on) {
      const { c, ease, mix, clamp } = pen;
      shape(
        c,
        [
          [-900, 210],
          [170, 210],
          [200, 900],
          [-900, 900],
        ],
        '#7a3f2a',
      );
      shape(
        c,
        [
          [590, 420],
          [1800, 420],
          [1800, 900],
          [570, 900],
        ],
        '#7a3f2a',
      );
      rect(c, 96, 60, 14, 150, '#4a2417', 4);
      rect(c, 690, 250, 14, 170, '#4a2417', 4);
      const t = clamp((time - 0.5) / 1.5);
      const part = t * t * 0.75 + t * 0.25;
      const riding = on && time > 0.5 && time < 2;
      const [a, b]: [Point, Point] = [
        [103, 72],
        [697, 262],
      ];
      const sag = riding ? 34 * Math.sin(part * Math.PI) : 0;
      const hang: Point = [mix(160, 620, part), 0];
      hang[1] = a[1] + ((hang[0] - a[0]) / (b[0] - a[0])) * (b[1] - a[1]) + sag;
      if (on) line(c, riding ? [a, hang, b] : [a, b], 7, '#2b1510');
      const size = 0.6;
      if (riding) {
        disc(c, hang[0], hang[1], 10, '#fff');
        drawFighter(
          pen,
          hang[0] - 16,
          hang[1] + 212 * size + 8 + 40,
          {
            ...stances.jump,
            hip: 124,
            lean: 0.12,
            feet: [
              [-20, 10],
              [-46, 26],
            ],
            hands: [
              [14, 88],
              [8, 86],
            ],
          },
          { size, sword: 0 },
        );
        for (let i = 0; i < 4; i++)
          line(
            c,
            [
              [hang[0] - 60 - i * 12, hang[1] + 34 + i * 34],
              [hang[0] - 60 - i * 12 - 130 * t, hang[1] + 34 + i * 34 - 42 * t],
            ],
            5,
            '#ffffff80',
          );
      } else if (on && time >= 2) {
        const drop = clamp((time - 2) / 0.25);
        drawFighter(
          pen,
          625 + ease((time - 2.2) / 1) * 60,
          mix(392, 420, drop),
          drop < 1 ? stances.jump : stances.guard,
          { size, sword: 0 },
        );
      } else {
        const x = mix(60, 140, clamp(time / 0.45));
        drawFighter(
          pen,
          x,
          210,
          time < 0.45
            ? runningStance(time * 2)
            : { ...stances.guard, lean: 0.25 + Math.sin(time * 3) * 0.05 },
          { size, sword: 0 },
        );
      }
    },
  },
});
