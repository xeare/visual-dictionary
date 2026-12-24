import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, disc, line } from '../../pictures/sketch';

export default defineWord({
  name: 'Sprite sorting error',
  summary: 'Things behind are drawn in front',
  meaning:
    'A flat picture that should be hidden behind something is painted on top of it, so a character walking behind a tree seems to stand on its leaves.',
  ask: 'Fix the sprite sorting: draw objects ordered by the height of their feet on the screen, those farther up first, updated every frame. The "with" picture shows the problem.',
  right: [
    'After the fix, whoever stands lower on the screen is in front',
    'The order changes as they walk around things',
  ],
  wrong: ['A character pasted over the tree they stand behind', 'Popping in front halfway through'],
  searches:
    'draw order wrong layer y sort character on top of tree behind overlapping order in layer 2d top down rpg',
  confusedWith: ['z-fighting', 'depth-layering', 'clipping'],
  order: 20,
  picture: {
    kind: 'motion',
    background: '#7cb56a',
    loop: 4,
    still: 1,
    frames: [0.3, 0.8, 1.2, 2.6, 3.3],
    draw({ c, block }, time, on) {
      for (let i = 0; i < 34; i++)
        line(
          c,
          [
            [scatter(i) * 800 - 10, scatter(i + 50) * 640 - 60],
            [scatter(i) * 800 - 5, scatter(i + 50) * 640 - 74],
          ],
          5,
          '#68a157',
        );
      const a = (time / 4) * Math.PI * 2 + Math.PI;
      const [x, y] = [380 + Math.cos(a) * 250, 390 + Math.sin(a) * 85];
      const big = () => {
        c.fillStyle = '#0003';
        c.beginPath();
        c.ellipse(390, 396, 120, 30, 0, 0, 7);
        c.fill();
        rect(c, 340, 250, 80, 145, '#6d4426', 12);
        for (const [tx, ty, r] of [
          [300, 190, 92],
          [460, 190, 92],
          [380, 110, 108],
          [380, 220, 88],
        ] as const)
          disc(c, tx, ty, r, '#2f7a42');
        for (const [tx, ty, r] of [
          [285, 170, 58],
          [440, 168, 58],
          [368, 86, 70],
        ] as const)
          disc(c, tx, ty, r, '#439956');
      };
      const walker = () => {
        c.fillStyle = '#0003';
        c.beginPath();
        c.ellipse(x, y, 52, 14, 0, 0, 7);
        c.fill();
        c.save();
        c.translate(x, y - Math.abs(Math.sin(time * 9)) * 9);
        if (Math.sin(a) > 0) c.scale(-1, 1);
        block(0, 0, { size: 98 });
        c.restore();
      };
      if (on || y > 392) {
        big();
        walker();
      } else {
        walker();
        big();
      }
    },
  },
});
