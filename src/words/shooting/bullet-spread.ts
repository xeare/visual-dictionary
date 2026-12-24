import { defineWord } from '../../dictionary/word';
import { drawBurst, scatter } from '../../pictures/fight';
import { drawGunner } from '../../pictures/gunner';
import { rect, disc, line, type Point } from '../../pictures/sketch';
import { drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Bullet spread',
  summary: 'Pellets fan out from the barrel',
  meaning:
    'Shots do not all go to the same point but scatter inside a cone. A shotgun fires many at once, so it is devastating up close and weak far away.',
  ask: 'Add bullet spread: fire 8 to 10 pellets at random angles inside a cone of about 12 degrees, more of them near the middle, each with its own tracer and hit mark.',
  right: ['Hits cluster at close range and thin out far away', 'Every shot has a slightly different pattern'],
  wrong: [
    'All pellets in one hole',
    'An even, mechanical fan each time',
    'Spread so wide that aiming is pointless',
  ],
  searches:
    'shotgun pellets scatter cone accuracy inaccurate buckshot scattergun random deviation fan close range weapon',
  confusedWith: ['crosshair-bloom', 'burst-fire', 'bullet-pattern'],
  order: 52,
  picture: {
    kind: 'motion',
    background: '#6b3a2e',
    loop: 2.6,
    still: 0.68,
    frames: [0.4, 0.62, 0.7, 0.85, 1.8],
    draw(pen, time, on) {
      const { c, clamp } = pen;
      drawTiles(pen);
      const fires = 0.55;
      const since = time - fires;
      rect(c, 640, -300, 700, 1200, '#3a1d16');
      rect(c, 640, -300, 12, 1200, '#9a5a48');
      const from: Point = [130, 260];
      for (let i = 0; since > 0 && i < 10; i++) {
        const a = on
          ? Math.sign(i - 4.5) * (Math.abs(i - 4.5) / 4.5) ** 1.7 * 0.24 + (scatter(i + 3) - 0.5) * 0.09
          : 0;
        const start: Point = [from[0] + 96, from[1]];
        const reach = (640 - start[0]) / Math.cos(a);
        const far = Math.min(reach, since * 2600);
        const tip: Point = [start[0] + Math.cos(a) * far, start[1] + Math.sin(a) * far];
        c.globalAlpha = 1 - clamp((since - 0.3) / 0.4);
        line(c, [start, tip], on ? 6 : 9, '#ffe7a0');
        c.globalAlpha = 1;
        if (far === reach) {
          disc(c, 646, tip[1], 14, '#17130f');
          disc(c, 646, tip[1], 8, '#ffb84a');
        }
      }
      if (since > 0 && since < 0.1) drawBurst(pen, 250, 260, 60, '#ffe066');
      drawGunner(pen, ...from, 0, { size: 48, kick: clamp(1 - Math.abs(since - 0.05) / 0.16) * 1.6 });
    },
  },
});
