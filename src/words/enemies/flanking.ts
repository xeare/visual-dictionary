import { defineWord } from '../../dictionary/word';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

type Point = [number, number];
const player: Point = [250, 260];
/** Straight in, and round the side. The middle one always holds the front. */
const direct: Point[][] = [
  [
    [830, 200],
    [560, 200],
  ],
  [
    [800, 270],
    [480, 270],
  ],
  [
    [830, 340],
    [560, 340],
  ],
];
const around: Point[][] = [
  [
    [830, 200],
    [640, 70],
    [430, 50],
    [270, 88],
  ],
  direct[1]!,
  [
    [830, 340],
    [640, 460],
    [430, 474],
    [270, 434],
  ],
];

function along(points: Point[], part: number): Point {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i]![0], p[1] - points[i]![1]));
  let left = part * lengths.reduce((sum, length) => sum + length, 0);
  for (const [i, length] of lengths.entries()) {
    if (left <= length) {
      const [a, b] = [points[i]!, points[i + 1]!];
      return [a[0] + ((b[0] - a[0]) * left) / length, a[1] + ((b[1] - a[1]) * left) / length];
    }
    left -= length;
  }
  return points[points.length - 1]!;
}

export default defineWord({
  name: 'Flanking',
  summary: 'Some circle round to your side',
  meaning:
    'While one enemy keeps you busy from the front, others go round and come at you from the sides or behind. It makes a group seem clever and forces you to move.',
  ask: 'Add flanking: one enemy holds the front and keeps attacking while one or two others take a wide route to the side or back of the player, out of reach, before closing in.',
  right: ['One stays in front while others go wide', 'You are attacked from more than one side'],
  wrong: [
    'All of them run at you in one line',
    'Standing around you taking turns (those are attack tokens)',
    'One enemy circling you at a distance (that is circle strafing)',
  ],
  searches:
    'enemies surround smart ai go around behind you attack from the side pincer dumb enemies all come from the front squad tactics cover',
  confusedWith: [
    'attack-tokens',
    'circle-strafing',
    'taking-cover',
    'ambush',
    'swarm-surround',
    'chokepoint',
  ],
  order: 35,
  picture: {
    kind: 'motion',
    background: '#3f5a2a',
    loop: 4,
    still: 1.7,
    frames: [0.5, 1.1, 1.7, 2.3, 3],
    draw(pen, time, on) {
      const { c, ease, limb, arrow } = pen;
      drawTiles(pen);
      const back = time > 3.5 ? 1 - ease((time - 3.5) / 0.4) : 1;
      const routes = on ? around : direct;
      const walked = ease(time / 2.6) * back;
      // The wall the player hides behind stops everything from the front
      c.fillStyle = '#0004';
      c.fillRect(336, 178, 44, 184);
      c.fillStyle = '#a9a294';
      c.fillRect(328, 168, 44, 184);
      c.fillStyle = '#7f796d';
      for (const y of [212, 258, 304]) c.fillRect(328, y, 44, 5);
      if (on)
        for (const i of [0, 2]) {
          const points = Array.from({ length: 24 }, (_, k) => along(routes[i]!, (k / 23) * 0.86));
          c.save();
          c.globalAlpha = 0.45;
          arrow(points, 13);
          c.restore();
        }
      for (const [i, route] of routes.entries()) {
        const [x, y] = along(route, walked);
        const facing = Math.atan2(player[1] - y, player[0] - x);
        const shoots = time > 1 && time < 3.4 && (i === 1 || walked > 0.93 || !on);
        const flown = ((time + i * 0.13) % 0.5) / 0.3;
        if (shoots && flown < 1) {
          const gap = Math.hypot(player[0] - x, player[1] - y);
          const wall = i === 1 || !on ? (x - 374) / Math.cos(facing + Math.PI) : gap - 40;
          const far = 56 + flown * (wall - 56);
          const at = (reach: number): Point => [x + Math.cos(facing) * reach, y + Math.sin(facing) * reach];
          limb([at(far), at(Math.max(50, far - 26))], 12, '#ffe9a0');
        }
        drawFromAbove(pen, x, y, facing, { size: 40, color: '#e0563f' });
      }
      const caught = on && walked > 0.93 && time < 3.5;
      const shake = caught ? Math.sin(time * 90) * 4 : 0;
      const facing = caught ? Math.sin(time * 5) * 1.4 : 0;
      drawFromAbove(pen, player[0] + shake, player[1], facing, { size: 44, hurt: caught });
    },
  },
});
