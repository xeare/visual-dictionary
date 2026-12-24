import { defineWord } from '../../dictionary/word';
import { enemyRed, disc, line, shape, along, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

const pillars: Point[] = [
  [250, 250],
  [430, 300],
  [590, 235],
];
const smooth = (x: number) =>
  270 +
  88 * Math.exp(-(((x - 250) / 78) ** 2)) -
  84 * Math.exp(-(((x - 425) / 82) ** 2)) +
  84 * Math.exp(-(((x - 595) / 78) ** 2));
const bumpy: Point[] = [
  [40, 270],
  [172, 270],
  [172, 345],
  [330, 345],
  [345, 300],
  [352, 300],
  [352, 205],
  [510, 205],
  [512, 235],
  [512, 330],
  [690, 330],
  [760, 270],
];

export default defineWord({
  name: 'Obstacle avoidance',
  summary: 'Swerves smoothly around things',
  meaning:
    'While moving, a character looks a short way ahead and steers gently around whatever is in the way: pillars, barrels, other characters. It handles the small things that a planned route ignores.',
  ask: 'Add obstacle avoidance: look about one second ahead along the movement direction, steer sideways away from the nearest obstacle in proportion to how close it is, and keep up speed.',
  right: ['They start to turn well before the obstacle', 'Smooth curves at full speed'],
  wrong: ['Bumping, stopping and turning on the spot', 'Shaking left and right in front of a pillar'],
  searches:
    'steering behavior dodge pillars crowd walks into each other avoid collision smooth curve swerve look ahead feeler',
  confusedWith: ['pathfinding', 'flocking', 'wander'],
  order: 78,
  picture: {
    kind: 'motion',
    background: '#8a6f8f',
    loop: 4,
    still: 2,
    frames: [0.4, 1.2, 2, 2.8, 3.6],
    draw(pen, time, on) {
      const { c, clamp } = pen;
      drawTiles(pen);
      for (const [x, y] of pillars) {
        disc(c, x + 7, y + 12, 50, '#0004');
        disc(c, x, y, 50, '#4a3850');
        disc(c, x, y - 4, 40, '#665070');
      }
      const at = (t: number): [number, number, number] => {
        const p = clamp(t / 3.8);
        if (!on) return along(bumpy, p);
        const x = 30 + p * 730;
        return [x, smooth(x), Math.atan2(smooth(x + 4) - smooth(x - 4), 8)];
      };
      const trail = Array.from({ length: 80 }, (_, i): Point => {
        const [x, y] = at((i / 79) * 3.8);
        return [x, y];
      });
      line(c, on ? trail : bumpy, 6, '#ffffff80', [2, 16]);
      const [x, y, facing] = at(time);
      if (on)
        shape(
          c,
          [
            [x, y],
            [x + Math.cos(facing - 0.35) * 150, y + Math.sin(facing - 0.35) * 150],
            [x + Math.cos(facing + 0.35) * 150, y + Math.sin(facing + 0.35) * 150],
          ],
          '#ffffff28',
        );
      drawFromAbove(pen, x, y, facing, { size: 36, color: enemyRed });
    },
  },
});
