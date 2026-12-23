import { defineWord } from '../../dictionary/word';
import { drawFigure } from '../../pictures/figure';

type Point = [number, number];
interface Throw {
  hip: Point;
  lean: number;
  feet: [Point, Point];
  hands: [Point, Point];
}
const poses: Record<'curved' | 'stiff', [Throw, Throw]> = {
  curved: [
    {
      hip: [30, -104],
      lean: -0.5,
      feet: [
        [40, -10],
        [-62, -10],
      ],
      hands: [
        [-74, 44],
        [66, 26],
      ],
    },
    {
      hip: [6, -92],
      lean: 0.72,
      feet: [
        [84, -10],
        [-86, -14],
      ],
      hands: [
        [82, -34],
        [-58, -30],
      ],
    },
  ],
  stiff: [
    {
      hip: [0, -122],
      lean: 0,
      feet: [
        [22, -10],
        [-26, -10],
      ],
      hands: [
        [-14, 86],
        [64, 14],
      ],
    },
    {
      hip: [4, -122],
      lean: 0.04,
      feet: [
        [26, -10],
        [-26, -10],
      ],
      hands: [
        [86, 4],
        [-30, -70],
      ],
    },
  ],
};

export default defineWord({
  name: 'Line of action',
  summary: 'One curve through the whole pose',
  meaning:
    'An imaginary line through the body, from the feet to the head or hand. In a strong pose it is one clear curve, like a drawn bow; if it is straight, the pose looks stiff.',
  ask: 'Give every key pose a clear line of action: one C or S curve running from the feet through the spine to the head or hand. Avoid straight, upright poses.',
  right: ['You can trace the pose with one stroke', 'The curve flips from the wind-up to the hit'],
  wrong: [
    'A straight, upright body that only moves its arms',
    'Limbs that break the curve in several places',
  ],
  searches:
    'dynamic pose stiff pose boring c curve s curve bent spine powerful gesture drawing flow throw exaggerated comic hero',
  confusedWith: ['readable-silhouette', 'arcs', 'lean'],
  order: 60,
  picture: {
    kind: 'motion',
    background: '#0f6b8a',
    loop: 3,
    still: 0.95,
    frames: [0.1, 0.55, 0.95, 1.22, 1.7],
    draw(pen, time, on) {
      const { c, floor, ease, mix } = pen;
      const ground = 492;
      const [x, scale] = [330, 1.46];
      floor(ground);
      const [wound, thrown] = poses[on ? 'curved' : 'stiff'];
      const rest = poses.stiff[0];
      const lerp = (a: Throw, b: Throw, part: number): Throw => {
        const point = (p: Point, q: Point): Point => [mix(p[0], q[0], part), mix(p[1], q[1], part)];
        return {
          hip: point(a.hip, b.hip),
          lean: mix(a.lean, b.lean, part),
          feet: [point(a.feet[0], b.feet[0]), point(a.feet[1], b.feet[1])],
          hands: [point(a.hands[0], b.hands[0]), point(a.hands[1], b.hands[1])],
        };
      };
      const calm: Throw = {
        ...rest,
        hands: [
          [20, -78],
          [-16, -80],
        ],
      };
      const release = 1.26;
      const now =
        time < 1.1
          ? lerp(calm, wound, ease((time - 0.15) / 0.6))
          : time < 2.2
            ? lerp(wound, thrown, ease((time - 1.1) / 0.26))
            : lerp(thrown, calm, ease((time - 2.2) / 0.6));
      const shoulder: Point = [now.hip[0] + Math.sin(now.lean) * 74, now.hip[1] - Math.cos(now.lean) * 74];
      const hand = ([dx, dy]: Point): Point => [shoulder[0] + dx, shoulder[1] - dy];
      const front = hand(now.hands[0]);
      c.translate(x, ground);
      c.scale(scale, scale);
      const ball = (px: number, py: number) => {
        c.fillStyle = '#ff5a4a';
        c.beginPath();
        c.arc(px, py, 22 * ease(time / 0.1), 0, 7);
        c.fill();
      };
      const flown = time - release;
      if (flown > 0) ball(70 + flown * 620, -215 + flown * flown * 380);
      drawFigure(pen, {
        hip: now.hip,
        lean: now.lean,
        feet: now.feet,
        hands: [front, hand(now.hands[1])],
        held: ([hx, hy]) => flown <= 0 && ball(hx, hy),
      });
      // The line itself, running on a little at both ends. Only for the two key poses.
      c.globalAlpha =
        time < 1.2
          ? ease((time - 0.45) / 0.3) * (1 - ease((time - 1.08) / 0.1))
          : ease((time - 1.3) / 0.12) * (1 - ease((time - 2.1) / 0.3));
      const beyond = (a: Point, b: Point, by: number): Point => [
        a[0] + (a[0] - b[0]) * by,
        a[1] + (a[1] - b[1]) * by,
      ];
      const foot: Point = on ? now.feet[1] : [0, -10];
      const end = on ? beyond(front, shoulder, 0.4) : beyond(shoulder, now.hip, 1.35);
      const all: Point[] = [beyond(foot, now.hip, 0.1), now.hip, shoulder, end];
      c.strokeStyle = '#ffffff';
      c.lineWidth = 13;
      c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i < 3; i++) {
        const [p0, p1, p2, p3] = [all[Math.max(0, i - 1)]!, all[i]!, all[i + 1]!, all[Math.min(3, i + 2)]!];
        for (let k = 0; k <= 12; k++) {
          const t = k / 12;
          const curve = (a: number, b: number, d: number, e: number) =>
            0.5 *
            (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3);
          c.lineTo(curve(p0[0], p1[0], p2[0], p3[0]), curve(p0[1], p1[1], p2[1], p3[1]));
        }
      }
      c.stroke();
    },
  },
});
