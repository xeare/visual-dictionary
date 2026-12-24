import { defineWord } from '../../dictionary/word';

type Point = [number, number];
const [cx, cy] = [330, 322];
const ahead = 34;
const apart = 66;
const [start, end] = [-Math.PI / 2, 0.1];

/** Where a foot is when it stands under a body that faces `angle`. */
const footAt = (angle: number, side: number): Point => [
  cx + Math.cos(angle) * ahead - Math.sin(angle) * apart * side,
  cy + Math.sin(angle) * ahead + Math.cos(angle) * apart * side,
];

export default defineWord({
  name: 'Turn in place',
  summary: 'Feet step round to face elsewhere',
  meaning:
    'Seen from above: a standing character first turns head and chest while the feet stay planted, then steps round, one foot after the other, to catch up.',
  ask: 'Add turn in place: while standing, turn the upper body first and keep the feet planted; past about 60 degrees, step the feet round one at a time. Do not spin the feet.',
  right: ['Head first, then chest, then feet', 'One foot is always still on the ground'],
  wrong: [
    'The whole body spinning like a turntable',
    'Feet skating in a circle (a kind of foot sliding)',
    'Small steps at every tiny movement of the view',
  ],
  searches:
    'rotate on the spot spinning turntable standing feet slide when turning camera look around pivot swivel step around',
  confusedWith: ['foot-sliding', 'head-tracking', 'tank-controls'],
  order: 12,
  picture: {
    kind: 'motion',
    background: '#26655f',
    loop: 4,
    still: 1.05,
    frames: [0.2, 0.75, 1.05, 1.32, 1.7],
    draw({ c, ease, limb, mix }, time, on) {
      const away = time < 2;
      const t = time % 2;
      const [from, to] = away ? [start, end] : [end, start];
      const angleIn = (begin: number, long: number) => mix(from, to, ease((t - begin) / long));
      const look = angleIn(0.3, 0.42);
      const body = angleIn(0.36, 0.5);
      // Floor tiles, seen from above
      c.fillStyle = '#0000001c';
      for (let i = -3; i < 12; i++)
        for (let j = -2; j < 8; j++) if ((i + j) % 2) c.fillRect(i * 95 - 10, j * 95 - 25, 95, 95);
      // What it looks at
      const beam = c.createRadialGradient(cx, cy, 40, cx, cy, 480);
      beam.addColorStop(0, '#fff8d0aa');
      beam.addColorStop(1, '#fff8d000');
      c.fillStyle = beam;
      c.beginPath();
      c.moveTo(cx, cy);
      c.arc(cx, cy, 480, look - 0.36, look + 0.36);
      c.fill();
      const foot = ([x, y]: Point, angle: number, color: string, lift = 0) => {
        c.save();
        c.translate(x, y);
        c.rotate(angle);
        const size = 1 + lift * 0.22;
        c.scale(size, size);
        c.fillStyle = color;
        c.beginPath();
        c.roundRect(-62, -28, 138, 56, 28);
        c.fill();
        c.restore();
      };
      const sides = away ? [1, -1] : [-1, 1];
      sides.forEach((side, i) => {
        if (!on) {
          // Feet dragged round with the body, scraping the floor
          if (Math.abs(body - from) > 0.02) {
            c.strokeStyle = '#ff5a4a';
            c.lineWidth = 30;
            c.lineCap = 'round';
            for (const reach of [ahead + 56]) {
              const own = Math.atan2(apart * side, reach);
              c.beginPath();
              c.arc(cx, cy, Math.hypot(reach, apart), from + own, body + own, to < from);
              c.stroke();
            }
          }
          return foot(footAt(body, side), body, '#58d0ff');
        }
        const step = ease((t - 0.88 - i * 0.34) / 0.32);
        const [a, b] = [footAt(from, side), footAt(to, side)];
        if (step > 0) foot(a, from, '#ffffff66');
        const lift = Math.sin(step * Math.PI);
        if (step > 0) {
          // The way the foot went
          c.strokeStyle = '#fff';
          c.lineWidth = 8;
          c.setLineDash([12, 11]);
          c.beginPath();
          const own = Math.atan2(apart * side, ahead + 60);
          c.arc(cx, cy, Math.hypot(apart, ahead + 60), from + own, to + own, to < from);
          c.stroke();
          c.setLineDash([]);
        }
        const at: Point = [mix(a[0], b[0], step), mix(a[1], b[1], step)];
        const angle = mix(from, to, step);
        if (lift > 0.01) foot([at[0] + 12 * lift, at[1] + 20 * lift], angle, '#0005');
        foot(at, angle, '#58d0ff', lift);
      });
      // Chest and arms, then the head
      c.save();
      c.translate(cx, cy);
      c.rotate(body);
      for (const side of [-1, 1])
        limb(
          [
            [-6, 100 * side],
            [-14, 148 * side],
            [44, 160 * side],
          ],
          38,
          '#f0b428',
        );
      c.fillStyle = '#ffc93c';
      c.beginPath();
      c.ellipse(0, 0, 44, 128, 0, 0, 7);
      c.fill();
      c.restore();
      c.save();
      c.translate(cx, cy);
      c.rotate(look);
      c.fillStyle = '#ffdc78';
      c.beginPath();
      c.arc(4, 0, 62, 0, 7);
      c.fill();
      c.fillStyle = '#17130f';
      for (const side of [-1, 1]) {
        c.beginPath();
        c.ellipse(42, 20 * side, 15, 9, 0, 0, 7);
        c.fill();
      }
      c.restore();
    },
  },
});
