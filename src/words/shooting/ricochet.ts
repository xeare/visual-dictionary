import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';
import { drawGunner } from '../../pictures/gunner';
import { enemyRed, rect, disc, line, along, type Point } from '../../pictures/sketch';
import { drawFromAbove } from '../../pictures/top-down';

const track: Point[] = [
  [196, 370],
  [420, 70],
  [620, 338],
  [722, 201],
];

export default defineWord({
  name: 'Ricochet',
  summary: 'Shots bounce off the walls',
  meaning:
    'Instead of stopping, a shot bounces off hard surfaces at the same angle it came in, and can hit something around a corner.',
  ask: 'Add a ricochet: reflect the shot off walls at a mirrored angle, up to 3 times, with a spark and a small loss of speed at each bounce, then let it end.',
  right: ['The angle out equals the angle in', 'A spark marks every bounce'],
  wrong: [
    'Turning toward enemies by itself (that is homing)',
    'Bouncing forever',
    'Leaving at a random angle',
  ],
  searches:
    'bouncing bullets bounce off wall mirror angle trick shot around corner pinball reflect pong tank',
  confusedWith: ['piercing-shot', 'bounce', 'homing-projectile', 'chain-lightning'],
  order: 82,
  picture: {
    kind: 'motion',
    background: '#35405e',
    loop: 3,
    still: 1.35,
    frames: [0.4, 0.75, 1.1, 1.45, 2.3],
    draw(pen, time, on) {
      const { c, clamp } = pen;
      rect(c, -900, -900, 3000, 970, '#1b2238');
      rect(c, -900, 450, 3000, 900, '#1b2238');
      rect(c, 300, 230, 60, 220, '#1b2238');
      rect(c, 560, 338, 130, 30, '#1b2238');
      rect(c, -900, 64, 3000, 8, '#7c8cc0');
      rect(c, 560, 336, 130, 8, '#7c8cc0');
      const starts = 0.35;
      const part = clamp((time - starts) / 1.25);
      const path = on ? track : track.slice(0, 2);
      const lengths = on ? [0.39, 0.74, 1] : [1];
      const speed = on ? part : clamp((time - starts) / 0.49);
      const [x, y] = along(path, speed);
      const seen: Point[] = path.filter((_, i) => i === 0 || speed >= lengths[i - 1]!);
      if (time > starts) line(c, [...seen, [x, y]], 7, '#fff2a0b0', [3, 15]);
      for (const [i, at] of path.slice(1).entries()) {
        const since = time - starts - lengths[i]! * (on ? 1.25 : 0.49);
        if (since > 0 && since < 0.3) drawBurst(pen, ...at, 58 - since * 100, '#ffd84a');
      }
      if (time > starts && speed < 1) disc(c, x, y, 15, '#fff2a0');
      const hit = on && speed >= 1;
      drawFromAbove(pen, 716, 200, 2.2, { size: 38, color: enemyRed, hurt: hit });
      drawGunner(pen, 140, 445, Math.atan2(-300, 224), {
        size: 42,
        kick: clamp(1 - Math.abs(time - starts - 0.04) / 0.12),
      });
    },
  },
});
