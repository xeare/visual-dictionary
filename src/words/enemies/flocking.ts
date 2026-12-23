import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import type { Pen } from '../../pictures/picture';

/** Someone seen from above: a round body with a snout and eyes that show which way they face. */
function drawFromAbove(
  { c, limb }: Pen,
  x: number,
  y: number,
  facing: number,
  { size = 40, color = '#ffc93c', alpha = 1, hurt = false, held = 0, swing = 0.5 } = {},
) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  if (alpha === 1) {
    c.fillStyle = '#0004';
    c.beginPath();
    c.arc(size * 0.14, size * 0.24, size * 1.02, 0, 7);
    c.fill();
  }
  c.rotate(facing);
  if (held) {
    c.save();
    c.translate(size * 0.45, size * 0.8);
    c.rotate(swing);
    limb(
      [
        [0, 0],
        [held, 0],
      ],
      size * 0.27,
      '#eef4f7',
    );
    limb(
      [
        [0, 0],
        [1, 0],
      ],
      size * 0.5,
      color,
    );
    c.restore();
  }
  c.fillStyle = color;
  c.beginPath();
  c.arc(0, 0, size, 0.72, -0.72);
  c.lineTo(size * 1.42, 0);
  c.fill();
  for (const side of [-1, 1]) {
    if (hurt) {
      const [ex, ey] = [size * 0.52, side * size * 0.4];
      const r = size * 0.17;
      limb(
        [
          [ex - r, ey - r],
          [ex + r, ey + r],
        ],
        size * 0.1,
        '#17130f',
      );
      limb(
        [
          [ex - r, ey + r],
          [ex + r, ey - r],
        ],
        size * 0.1,
        '#17130f',
      );
      continue;
    }
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(size * 0.5, side * size * 0.4, size * 0.27, 0, 7);
    c.fill();
    c.fillStyle = '#17130f';
    c.beginPath();
    c.arc(size * 0.6, side * size * 0.38, size * 0.15, 0, 7);
    c.fill();
  }
  c.restore();
}

function drawTiles({ c }: Pen) {
  c.fillStyle = '#ffffff0b';
  for (let i = -8; i < 18; i++)
    for (let j = -8; j < 14; j++) if ((i + j) % 2) c.fillRect(i * 76, j * 76 - 6, 76, 76);
}

const [loop, step] = [4, 1 / 60];
const steps = loop / step;
type Moment = [x: number, y: number, facing: number][];

/** A place on an oval track, optionally to one side of it. */
const track = (t: number, wide: number, high: number, aside = 0): [number, number] => {
  const [cos, sin] = [Math.cos((t / loop) * Math.PI * 2), Math.sin((t / loop) * Math.PI * 2)];
  const out = aside / Math.hypot(high * cos, wide * sin);
  return [380 + (wide + out * high) * cos, 260 + (high + out * wide) * sin];
};

/** Where each one likes to be in the group: how far back, and how far to the side. */
const favorites = [2, 3, 4, 4, 3, 2].flatMap((across, row) =>
  Array.from({ length: across }, (_, i) => ({
    back: 0.5 + 0.22 * (row + 0.5 * scatter(row * 5 + i)),
    aside: 52 * (i - (across - 1) / 2 + 0.35 * (scatter(row * 5 + i + 30) - 0.5)),
  })),
);

/** The flock keeps apart, copies its neighbors' direction and stays together. Otherwise all chase one point. */
function chase(flock: boolean): Moment[] {
  const goal = (i: number, t: number) =>
    flock ? track(t - favorites[i]!.back, 200, 130, favorites[i]!.aside) : track(t - 0.95, 200, 130);
  let swarm = favorites.map((_, i) => {
    const [x, y] = goal(i, 0);
    return { x, y, vx: 0, vy: 0 };
  });
  const moments: Moment[] = [];
  for (let n = 0; n < steps * 4; n++) {
    const before = swarm;
    swarm = before.map((one, i) => {
      const [goalX, goalY] = goal(i, n * step);
      const [wasX, wasY] = goal(i, (n - 1) * step);
      let ax = (goalX - one.x) * 14 + ((goalX - wasX) / step - one.vx) * 6;
      let ay = (goalY - one.y) * 14 + ((goalY - wasY) / step - one.vy) * 6;
      if (flock) {
        const near = before.filter(
          (other) => other !== one && Math.hypot(one.x - other.x, one.y - other.y) < 110,
        );
        for (const other of near) {
          const [dx, dy] = [one.x - other.x, one.y - other.y];
          const gap = Math.hypot(dx, dy) + 0.01;
          const push = (Math.max(0, 60 - gap) * 100) / gap;
          ax += dx * push + ((other.vx - one.vx) * 4) / near.length;
          ay += dy * push + ((other.vy - one.vy) * 4) / near.length;
        }
      } else {
        // A little jostling, a whole number of times per loop
        ax += 900 * Math.sin(((n * 3) / steps) * Math.PI * 2 + i * 2.4);
        ay += 900 * Math.cos(((n * 4) / steps) * Math.PI * 2 + i * 1.7);
      }
      const [vx, vy] = [one.vx + ax * step, one.vy + ay * step];
      return { x: one.x + vx * step, y: one.y + vy * step, vx, vy };
    });
    if (n >= steps * 2) moments.push(swarm.map(({ x, y, vx, vy }) => [x, y, Math.atan2(vy, vx)]));
  }
  return moments;
}

const chases = new Map<boolean, Moment[]>();

/** The swarm at a moment, blended from two rounds so the end meets the beginning. */
function swarmAt(time: number, flock: boolean): Moment {
  if (!chases.has(flock)) chases.set(flock, chase(flock));
  const moments = chases.get(flock)!;
  const at = Math.min(steps - 1, Math.floor(time / step));
  const [first, second, part] = [moments[at]!, moments[at + steps]!, time / loop];
  return second.map(([x, y, facing], i) => {
    const [fx, fy, was] = first[i]!;
    const turn = Math.atan2(Math.sin(was - facing), Math.cos(was - facing));
    return [x + (fx - x) * part, y + (fy - y) * part, facing + turn * part];
  });
}

export default defineWord({
  name: 'Flocking',
  summary: 'A swarm moves like birds',
  meaning:
    'Each one follows three simple rules: keep a little distance, head the same way as your neighbors, and stay with the group. Together they move like birds or fish, with no leader.',
  ask: 'Use flocking (boids) for the swarm: separation, alignment and cohesion, so they turn together and keep their spacing. Do not let them all pile onto the same point.',
  right: ['Each one can be counted', 'Neighbors point the same way', 'Turns ripple through the whole group'],
  wrong: [
    'All stacked on one point, looking like a single enemy',
    'Everyone wandering their own way',
    'A stiff block that moves as one piece',
  ],
  searches:
    'boids swarm birds fish school bats bees insects murmuration herd overlap stack on top of each other clump bunch up move together group',
  confusedWith: ['particles', 'attack-tokens'],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#23409a',
    loop,
    still: 2.3,
    frames: [0.3, 1.1, 1.9, 2.7, 3.5],
    draw(pen, time, on) {
      drawTiles(pen);
      for (const [x, y, facing] of swarmAt(time, on))
        drawFromAbove(pen, x, y, facing, { size: 25, color: '#ff8a5c' });
      const [[x, y], [nextX, nextY]] = [track(time, 300, 195), track(time + 0.05, 300, 195)];
      drawFromAbove(pen, x, y, Math.atan2(nextY - y, nextX - x), { size: 42 });
    },
  },
});
