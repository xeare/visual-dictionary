import { defineWord } from '../../dictionary/word';
import { drawFigure, joint } from '../../pictures/figure';
import type { Pen } from '../../pictures/picture';

type Point = [number, number];
const colors: [string, string, string] = ['#ffc93c', '#c98a1c', '#ffc93c'];

/** The figure seen from the front, from two mirrored halves. Hands are measured from the hip, outward. */
function fromTheFront(pen: Pen, hip: Point, feet: [Point, Point], hands: [Point, Point]) {
  const { c, limb } = pen;
  for (const i of [1, 0] as const) {
    const side = i ? -1 : 1;
    const foot: Point = [(feet[i][0] - hip[0]) * side, feet[i][1] - hip[1]];
    c.save();
    c.translate(...hip);
    c.scale(side, 1);
    c.save();
    c.beginPath();
    c.rect(-1, -400, 400, 401);
    c.rect(-400, 0, 800, 600);
    c.clip();
    const hidden: Point = [0, 10];
    drawFigure(pen, { hip: [0, 0], feet: [foot, foot], hands: [hidden, hidden], colors });
    c.restore();
    c.restore();
  }
  // One round head over the seam of the two halves
  c.fillStyle = colors[0];
  c.beginPath();
  c.arc(hip[0], hip[1] - 118, 37, 0, 7);
  c.fill();
  c.fillStyle = '#17130f';
  for (const side of [-1, 1]) {
    c.beginPath();
    c.ellipse(hip[0] + side * 17, hip[1] - 121, 5, 8, 0, 0, 7);
    c.fill();
  }
  for (const i of [1, 0] as const) {
    c.save();
    c.translate(...hip);
    c.scale(i ? -1 : 1, 1);
    const shoulder: Point = [18, -68];
    limb([shoulder, joint(shoulder, hands[i], 46, 46, 1), hands[i]], 19, '#f0b428');
    c.restore();
  }
}

export default defineWord({
  name: 'Twinning',
  summary: 'Both sides mirror each other',
  meaning:
    'Both arms or legs do exactly the same thing at the same moment, like a reflection. It makes a pose or gesture look stiff and lifeless, except in deliberate power moves.',
  ask: 'Avoid twinning: give each hand its own job, put the weight on one leg, and offset left and right by a few frames. The "with" picture shows the problem.',
  right: ['After the fix, left and right differ in pose', 'One side leads and the other follows'],
  wrong: [
    'Two arms rising together like wings',
    'A stance you could fold down the middle',
    'Offsetting a two-fisted slam that was meant to be even',
  ],
  searches:
    'symmetrical pose mirrored arms both hands same time stiff robotic flat boring stance t pose doll puppet symmetry',
  confusedWith: ['overlapping-action', 'weight-shift'],
  order: 65,
  picture: {
    kind: 'motion',
    background: '#8f2f7f',
    loop: 3,
    still: 1.1,
    frames: [0, 0.55, 1.1, 1.6, 2.2],
    draw(pen, time, on) {
      const { c, floor, ease } = pen;
      const ground = 480;
      floor(ground);
      c.translate(380, ground);
      c.scale(1.56, 1.56);
      const raised = ease((time - 0.25) / 0.65) - ease((time - 1.8) / 0.8);
      const wave = Math.sin(time * Math.PI * 4) * raised;
      const swinging: Point = [
        18 + Math.sin(0.35 + raised * 2 + wave * 0.12) * 88,
        -68 + Math.cos(0.35 + raised * 2 + wave * 0.12) * 88,
      ];
      if (on) {
        fromTheFront(
          pen,
          [0, -121],
          [
            [32, -10],
            [-32, -10],
          ],
          [swinging, swinging],
        );
        // The mirror line
        c.strokeStyle = '#fff';
        c.lineWidth = 6;
        c.setLineDash([15, 13]);
        c.beginPath();
        c.moveTo(0, -295);
        c.lineTo(0, 12);
        c.stroke();
        c.setLineDash([]);
        return;
      }
      fromTheFront(
        pen,
        [-22, -117],
        [
          [30, -10],
          [-30, -10],
        ],
        [swinging, [34, -8]],
      );
    },
  },
});
