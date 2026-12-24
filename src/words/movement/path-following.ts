import { defineWord } from '../../dictionary/word';

type Point = [x: number, y: number];
const loop = 4;

/** Middle of the road, a closed loop. The first and every second one carries a flag. */
const road: Point[] = [
  [96, 250],
  [214, 76],
  [380, 250],
  [560, 72],
  [672, 250],
  [560, 442],
  [380, 372],
  [190, 446],
];
const flags = road.filter((_, i) => i % 2 === 0);

/** Points at equal distances along a closed route, with rounded or sharp corners. */
function route(points: Point[], round: boolean): Point[] {
  const fine: Point[] = [];
  points.forEach((from, i) => {
    const at = (k: number) => points[(i + k + points.length) % points.length]!;
    const [before, to, after] = [at(-1), at(1), at(2)];
    for (let k = 0; k < 60; k++) {
      const t = k / 60;
      fine.push(
        [0, 1].map((axis) => {
          const [a, b, d, e] = [before[axis]!, from[axis]!, to[axis]!, after[axis]!];
          if (!round) return b + (d - b) * t;
          return (
            0.5 *
            (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t ** 2 + (3 * b - a - 3 * d + e) * t ** 3)
          );
        }) as Point,
      );
    }
  });
  const lengths = [0];
  fine.forEach(([x, y], i) => {
    const [nextX, nextY] = fine[(i + 1) % fine.length]!;
    lengths.push(lengths[i]! + Math.hypot(nextX - x, nextY - y));
  });
  const total = lengths.at(-1)!;
  return Array.from({ length: 400 }, (_, i) => {
    const goal = (i / 400) * total;
    return fine[
      Math.max(
        0,
        lengths.findLastIndex((length) => length <= goal),
      )
    ]!;
  });
}
const along = route(road, true);
const straight = route(flags, false);

export default defineWord({
  name: 'Path following',
  summary: 'Travels a set route, rounding corners',
  meaning:
    'A guard, cart or platform moves along a route you laid out, turning smoothly through every bend, instead of cutting straight from point to point.',
  ask: 'Use path following: move it along a smooth curve through the waypoints at an even speed, always facing the way it travels. Do not cut straight across or turn on the spot at each point.',
  right: ['It stays on the route through every bend', 'It turns gradually and points where it is going'],
  wrong: [
    'Straight lines and sudden turns between points',
    'Roaming without a route (that is wander)',
    'Finding a way around obstacles by itself (that is pathfinding)',
  ],
  searches:
    'patrol route waypoints spline curve track rail road cart train guard moving platform robotic turns sharp corners cutting corner checkpoint',
  confusedWith: [
    'wander',
    'leading-lines',
    'patrol-path',
    'conveyor-chain',
    'pathfinding',
    'moving-platform',
    'zipline',
  ],
  order: 80,
  picture: {
    kind: 'motion',
    background: '#4a8a3c',
    loop,
    still: 0.98,
    frames: [0.3, 0.65, 0.98, 1.4, 1.9],
    draw({ c }, time, on) {
      const disc = (x: number, y: number, rx: number, ry: number, color: string) => {
        c.fillStyle = color;
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, 7);
        c.fill();
      };
      c.lineJoin = c.lineCap = 'round';
      for (const [width, color] of [
        [92, '#6b5638'],
        [78, '#d8b984'],
      ] as const) {
        c.strokeStyle = color;
        c.lineWidth = width;
        c.beginPath();
        for (const point of along) c.lineTo(...point);
        c.closePath();
        c.stroke();
      }
      // Things a straight line runs into
      disc(232, 214, 54, 34, '#2c6b3f');
      disc(232, 206, 40, 24, '#3f9a55');
      disc(544, 214, 62, 36, '#2b6fa8');
      disc(544, 214, 50, 26, '#58b4e8');
      const path = on ? along : straight;
      const at = (moment: number) => path[((Math.floor((moment / loop) * 400) % 400) + 400) % 400]!;
      // Where it has been
      c.strokeStyle = '#fff';
      c.lineWidth = 11;
      c.setLineDash([4, 24]);
      c.beginPath();
      const start = Math.floor((time / loop) * 400);
      for (let i = Math.max(0, start - 150); i <= start; i++) c.lineTo(...path[i]!);
      c.stroke();
      c.setLineDash([]);
      for (const [x, y] of flags) {
        c.fillStyle = '#3a2414';
        c.fillRect(x - 3, y - 62, 7, 66);
        c.fillStyle = '#e2342c';
        c.beginPath();
        c.moveTo(x + 4, y - 62);
        c.lineTo(x + 44, y - 46);
        c.lineTo(x + 4, y - 30);
        c.fill();
      }
      // Cart seen from above
      const [x, y] = at(time);
      const [aheadX, aheadY] = at(time + 0.05);
      const [behindX, behindY] = on ? at(time - 0.05) : [x, y];
      c.save();
      c.translate(x, y);
      c.rotate(Math.atan2(aheadY - behindY, aheadX - behindX));
      c.fillStyle = '#0004';
      c.beginPath();
      c.roundRect(-50, -28, 106, 68, 14);
      c.fill();
      c.fillStyle = '#17130f';
      for (const wheel of [-36, 18]) for (const side of [-38, 24]) c.fillRect(wheel, side, 28, 14);
      c.fillStyle = '#ffc93c';
      c.beginPath();
      c.roundRect(-52, -30, 108, 60, 16);
      c.fill();
      c.fillStyle = '#8a4a1c';
      c.beginPath();
      c.roundRect(-42, -20, 58, 40, 8);
      c.fill();
      disc(38, -13, 6, 8, '#17130f');
      disc(38, 13, 6, 8, '#17130f');
      c.restore();
    },
  },
});
