import { defineWord } from '../../dictionary/word';
import { drawFigure } from '../../pictures/figure';

type Point = [number, number];
const begin = 0.4;
const long = 0.42;
// Hips, chest, arm, sword: each starts a little after the one before
const late = [0, 0.16, 0.32, 0.48];
const colors = ['#ff5a4a', '#58d0ff', '#8be35a', '#ffffff'];
const back = 2.1;

export default defineWord({
  name: 'Overlapping action',
  summary: 'Body parts move one after another',
  meaning:
    'In one movement the parts of a body start and arrive at different times: hips first, then chest, then arm, then hand. If everything moves together it looks like a robot.',
  ask: 'Use overlapping action: start the hips first, then chest, arm and hand, each a few frames later, and let them arrive in that order. Never start and stop every part together.',
  right: ['The hips lead and the hand arrives last', 'Each part starts before the last one stops'],
  wrong: [
    'All parts starting and stopping on the same frame',
    'Parts waiting politely for each other to finish',
    'Only loose hair or cloth lagging (that is follow-through)',
  ],
  searches:
    'robotic stiff whole body moves at once staggered timing offset joints successive breaking of joints fluid whip natural organic drag lead',
  confusedWith: ['follow-through', 'secondary-action', 'twinning', 'rubber-hose'],
  order: 42,
  picture: {
    kind: 'motion',
    background: '#a3324a',
    loop: 3,
    still: 0.74,
    frames: [0.3, 0.62, 0.8, 1.02, 1.5],
    draw(pen, time, on) {
      const { c, floor, ease, mix } = pen;
      const ground = 372;
      floor(ground);
      const delay = (i: number) => (on ? late[i]! : 0);
      const [hips, chest, arm, tip] = late.map(
        (_, i) => ease((time - begin - delay(i)) / long) - ease((time - back - delay(i) * 0.6) / long),
      ) as [number, number, number, number];
      c.save();
      c.translate(322, ground);
      c.scale(1.36, 1.36);
      const hip: Point = [mix(-40, 74, hips), mix(-116, -90, hips)];
      const lean = mix(-0.12, 0.46, chest) - 0.45 * (hips - chest);
      const shoulder: Point = [hip[0] + Math.sin(lean) * 74, hip[1] - Math.cos(lean) * 74];
      const angle = mix(-2.5, 0.12, arm);
      const hand: Point = [shoulder[0] + Math.cos(angle) * 86, shoulder[1] - Math.sin(angle) * 86];
      const sword = mix(-3.3, 0.05, tip);
      const marks: Point[] = [hip, [mix(hip[0], shoulder[0], 0.8), mix(hip[1], shoulder[1], 0.8)]];
      const step = ease(hips * 1.15);
      drawFigure(pen, {
        hip,
        lean,
        feet: [
          [mix(-6, 146, step), -10 - Math.sin(step * Math.PI) * 16],
          [-66, -10],
        ],
        hands: [hand, [shoulder[0] - 30, shoulder[1] + 70]],
        held: () => {
          c.save();
          c.translate(...hand);
          c.rotate(-sword);
          c.fillStyle = '#fff';
          c.beginPath();
          c.roundRect(6, -8, 100, 16, 8);
          c.fill();
          c.restore();
        },
      });
      // A mark on each part, in the color of its bar
      [...marks, hand].forEach((point, i) => {
        c.fillStyle = '#17130f';
        c.beginPath();
        c.arc(...point, 17, 0, 7);
        c.fill();
        c.fillStyle = colors[i]!;
        c.beginPath();
        c.arc(...point, 12, 0, 7);
        c.fill();
      });
      c.restore();
      // When each part moves
      const timeAt = (t: number) => 60 + (t - 0.2) * 520;
      colors.forEach((color, i) => {
        const y = 390 + i * 31;
        c.fillStyle = '#0004';
        c.fillRect(60, y, 640, 24);
        c.fillStyle = color;
        c.beginPath();
        c.roundRect(timeAt(begin + delay(i)), y, long * 520, 24, 8);
        c.fill();
      });
      if (time > 0.2 && time < 1.43) {
        c.fillStyle = '#17130f';
        c.fillRect(timeAt(time) - 5, 380, 10, 138);
      }
    },
  },
});
