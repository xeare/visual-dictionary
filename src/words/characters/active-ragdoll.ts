import { defineWord } from '../../dictionary/word';
import type { Pen } from '../../pictures/picture';
import { linkedPoints, record, stepsPerSecond } from '../../pictures/simulation';

type Point = [number, number];
const ground = 462;
const radius = 15;
const size = 1.5;
// Head, neck, hip, then elbow and hand, knee and foot for each side
const pose: Point[] = (
  [
    [252, 60],
    [250, 104],
    [246, 180],
    [222, 138],
    [246, 170],
    [262, 146],
    [298, 128],
    [246, 236],
    [226, 292],
    [272, 232],
    [276, 292],
  ] as Point[]
).map(([x, y]) => [(x - 250) * size + 296, (y - 292) * size + ground - radius]);
const bones: Point[] = [
  [0, 1],
  [1, 2],
  [1, 3],
  [3, 4],
  [1, 5],
  [5, 6],
  [2, 7],
  [7, 8],
  [2, 9],
  [9, 10],
];
const far = (a: number, b: number) => Math.hypot(pose[a]![0] - pose[b]![0], pose[a]![1] - pose[b]![1]);
const hitAt = 0.45;
const gravity = 2000;

function shove(muscles: boolean) {
  const pairs: [number, number, number, number][] = bones.map(([a, b]) => [a, b, far(a, b), 1]);
  // Loose joints still cannot fold completely
  pairs.push([0, 2, far(0, 2), muscles ? 0.1 : 0.3], [7, 9, 40, 0.04]);
  const { positions, step } = linkedPoints(
    pose,
    { pairs },
    {
      gravity,
      drag: 0.9985,
      push(now, before, frame) {
        const since = frame / stepsPerSecond - hitAt;
        if (frame === Math.round(hitAt * stepsPerSecond))
          [12, 10, 4, 7, 6, 7, 6].forEach((speed, i) => (before[i * 2] = now[i * 2]! - speed));
        if (!muscles || since < 0) return;
        // Muscles: every joint is drawn back to the pose, weakly at first, then firmly
        const strength = 24 + 70 * Math.min(1, since / 1.4) ** 2;
        for (let i = 0; i < pose.length; i++) {
          const feet = i === 8 || i === 10;
          for (const k of [0, 1]) {
            const at = i * 2 + k;
            const speed = now[at]! - before[at]!;
            const pull = (feet ? 900 : strength) * (pose[i]![k]! - now[at]!) - (k ? gravity * 0.97 : 0);
            before[at] = now[at]! - speed * (feet ? 0.8 : 0.972) - pull / stepsPerSecond ** 2;
          }
        }
      },
      collide(now, before, i, frame) {
        if (frame / stepsPerSecond < hitAt) return void ([now[i], now[i + 1]] = pose[i / 2]!);
        const floor = ground - (i === 0 ? 42 : i === 2 || i === 4 ? 30 : radius);
        if (now[i + 1]! < floor) return;
        now[i + 1] = floor;
        before[i] = now[i]! - (now[i]! - before[i]!) * 0.6;
      },
    },
  );
  return record(positions, 3.6, step);
}
const limp = shove(false);
const held = shove(true);

function body({ c, limb }: Pen, at: (i: number) => Point, [near, back, arm]: string[], face = true) {
  const joints = (list: number[], width: number, color: string) => limb(list.map(at), width, color);
  joints([1, 3, 4], 26, back!);
  joints([2, 7, 8], 33, back!);
  joints([1, 2], 68, near!);
  joints([2, 9, 10], 33, near!);
  joints([1, 5, 6], 26, arm!);
  const [hx, hy] = at(0);
  const [nx, ny] = at(1);
  c.save();
  c.translate(hx, hy);
  c.rotate(-Math.atan2(nx - hx, ny - hy));
  c.fillStyle = near!;
  c.beginPath();
  c.arc(0, 0, 45, 0, 7);
  c.fill();
  if (face) {
    c.fillStyle = '#17130f';
    c.beginPath();
    c.ellipse(22, -4, 7, 11, 0, 0, 7);
    c.fill();
  }
  c.restore();
}

export default defineWord({
  name: 'Active ragdoll',
  summary: 'Knocked about, but fights to stand',
  meaning:
    'The body is moved by physics, so hits really shove it, but its joints also have muscles that keep pulling it back to its pose. It reels and flails, then recovers.',
  ask: 'Use an active ragdoll: simulate the body with physics while motors in the joints pull it toward the current animation pose, weaker right after a hit, then stronger. Do not let it go limp.',
  right: ['Every hit bends it differently', 'It struggles back into its pose'],
  wrong: [
    'Dropping in a heap (that is a plain ragdoll)',
    'Standing like a post when hit',
    'Trembling from muscles that are too strong',
  ],
  searches:
    'physical animation wobbly drunk stumble balance powered ragdoll gang beasts human fall flat euphoria gta stagger flail physics hit reaction',
  confusedWith: ['ragdoll', 'procedural-animation', 'overshoot', 'physics-jitter'],
  order: 52,
  picture: {
    kind: 'motion',
    background: '#7c2f5c',
    loop: 3.6,
    still: 0.72,
    frames: [0.4, 0.58, 0.78, 1.2, 2.4],
    prepare: () => limp.prepare() && held.prepare(),
    draw(pen, time, on) {
      const { c, limb, floor } = pen;
      floor(ground);
      // The pose it wants to be in
      if (on) {
        c.globalAlpha = 0.25;
        body(pen, (i) => pose[i]!, ['#d9a5c6', '#d9a5c6', '#d9a5c6'], false);
        c.globalAlpha = 1;
      }
      const p = (on ? held : limp).at(time);
      // The heap fades away before it all starts again
      if (!on) c.globalAlpha = Math.min(1, time / 0.15, (3.6 - time) / 0.3);
      body(pen, (i) => [p[i * 2]!, p[i * 2 + 1]!], ['#ffc93c', '#c98a1c', '#f0b428']);
      c.globalAlpha = 1;
      // A boxing glove on a stick
      const out = time < hitAt ? (time / hitAt) ** 3 : Math.max(0, 1 - (time - hitAt - 0.06) / 0.4);
      const glove = -40 + 252 * Math.min(1, out);
      limb(
        [
          [-60, 190],
          [glove - 20, 190],
        ],
        20,
        '#e8eef2',
      );
      c.fillStyle = '#ff5a4a';
      c.beginPath();
      c.roundRect(glove - 40, 146, 86, 86, 36);
      c.fill();
      c.fillStyle = '#fff';
      c.fillRect(glove - 52, 156, 20, 66);
    },
  },
});
