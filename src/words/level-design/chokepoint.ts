import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { enemyRed, rect, disc } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Chokepoint',
  summary: 'Narrow gap everyone must pass',
  meaning:
    'A narrow passage, such as a bridge, door or canyon, that the main route has to go through. A few defenders can hold it, because attackers must come through a few at a time.',
  ask: 'Add a chokepoint: narrow the route between the two sides to about two characters wide, with open space before and after it, and give attackers at least one slower way around.',
  right: ['A crowd becomes a thin line at the gap', 'Open ground on both sides of it'],
  wrong: ['A long corridor that is narrow all the way', 'A gap with no other way around in a fair match'],
  searches:
    'bottleneck funnel narrow passage bridge doorway defend hold the line thermopylae 300 tower defense canyon map design',
  confusedWith: ['arena', 'flanking', 'gated-area'],
  order: 60,
  picture: {
    kind: 'motion',
    background: '#6d8450',
    loop: 5,
    still: 2.5,
    frames: [0.4, 1.4, 2.4, 3.4, 4.4],
    draw(pen, time, on) {
      const { c, mix, clamp } = pen;
      drawTiles(pen);
      if (on)
        for (const [y, h] of [
          [-300, 500],
          [320, 600],
        ] as const) {
          rect(c, 300, y, 170, h, '#3c4732', 14);
          rect(c, 300, y - 12, 170, h, '#7d7768', 14);
          for (let i = 0; i < 9; i++)
            disc(
              c,
              330 + scatter(i + y) * 110,
              y + 30 + i * 52,
              16,
              i * 52 + 30 < h - 25 ? '#8f8979' : '#0000',
            );
        }
      for (let i = 0; i < 9; i++) {
        const x = 540 + i * 74 - time * 150;
        if (x < 150) continue;
        const wide = 40 + ((i * 4) % 9) * 55;
        const near = clamp((x - 460) / 200);
        const y = on ? mix(260 + (wide - 260) * 0.1, wide, near * near * (3 - 2 * near)) : wide;
        drawFromAbove(pen, x, y, Math.PI + (on && x > 460 && x < 640 ? (y < 260 ? -0.5 : 0.5) : 0), {
          size: 28,
          color: enemyRed,
          alpha: clamp((x - 150) / 40),
        });
      }
      for (const y of [190, 330]) drawFromAbove(pen, 100, y, y < 260 ? 0.2 : -0.2, { size: 34 });
    },
  },
});
