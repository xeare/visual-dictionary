import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, disc } from '../../pictures/sketch';

export default defineWord({
  name: 'Tile seams',
  summary: 'Thin cracks between map tiles',
  meaning:
    'Hairline gaps open between tiles that should touch, showing the background through them. They blink on and off as the camera scrolls or zooms.',
  ask: 'Fix the tile seams: snap the camera and tiles to whole pixels, use whole-number zoom steps, and overlap the tiles by a hair. The "with" picture shows the problem.',
  right: [
    'After the fix, the ground is one unbroken surface while scrolling',
    'It holds at every zoom level',
  ],
  wrong: ['A grid of thin dark lines', 'Lines in the color of another tile (that is texture bleeding)'],
  searches:
    'gaps between tiles lines in tilemap cracks grid lines appear when moving camera hairline background showing pixel snapping',
  confusedWith: ['texture-bleeding', 'tiling', 'autotiling'],
  order: 60,
  picture: {
    kind: 'motion',
    background: '#101820',
    loop: 4,
    still: 1.3,
    frames: [0.2, 1, 1.8, 2.6, 3.4],
    draw({ c, block }, time, on) {
      const cell = 95;
      const view = time * 60;
      for (let i = -1; i < 11; i++)
        for (let j = -1; j < 8; j++) {
          const x = i * cell - (view % (cell * 2));
          const y = j * cell - 75;
          const path = j === 3;
          const gapX = on && scatter(i + Math.floor(time * 1.5) * 3) > 0.3 ? 4 : 0;
          const gapY = on && scatter(j + 20 + Math.floor(time * 1.2) * 5) > 0.35 ? 4 : 0;
          rect(
            c,
            x,
            y,
            cell - gapX + (gapX ? 0 : 0.7),
            cell - gapY + (gapY ? 0 : 0.7),
            path ? '#e2c48c' : '#5fae6a',
          );
          for (let k = 0; k < 4; k++)
            disc(
              c,
              x + 14 + scatter(k + 3) * 66,
              y + 14 + scatter(k + 13) * 66,
              6,
              path ? '#cda768' : '#4d9859',
            );
        }
      block(380, 285, { size: 74 });
    },
  },
});
