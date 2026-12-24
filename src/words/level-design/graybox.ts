import { defineWord } from '../../dictionary/word';
import { rect, disc, along, hop, tree, house, type Point } from '../../pictures/sketch';

const steps: Point[] = [
  [60, 430],
  [250, 430],
  [330, 340],
  [470, 340],
  [550, 250],
  [720, 250],
];

export default defineWord({
  name: 'Graybox',
  summary: 'Rough level made of plain blocks',
  meaning:
    'A first version of a level built from plain gray boxes, with no art at all. You can walk through it and fix distances, jumps and sight lines before anyone spends time on decoration.',
  ask: 'Graybox the level first: build it from plain untextured boxes at real size, with collision, so jumps and distances can be tested. No art, props or detailed lighting yet.',
  right: ['Only simple shapes in a few plain grays', 'You can already play from start to finish'],
  wrong: [
    'Pretty scenery that cannot be moved cheaply',
    'Boxes in random sizes that ignore how far a jump reaches',
    'A finished game with a minimal look (that is flat vector)',
  ],
  searches:
    'blockout whitebox greybox prototype placeholder level rough layout untextured cubes before art test map',
  confusedWith: ['greebles', 'modular-pieces', 'flat-vector'],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#aab4bd',
    loop: 4,
    still: 1.7,
    frames: [0.3, 1, 1.7, 2.4, 3.4],
    draw({ c, block }, time, on) {
      const gray = on;
      if (!gray) {
        rect(c, -900, -900, 3000, 2400, '#8fd0ea');
        disc(c, 610, 60, 44, '#fff2b0');
        for (let i = 0; i < 7; i++) disc(c, i * 170 - 60, 470, 130, '#77b98a');
      }
      const slab = (x: number, y: number, w: number) => {
        rect(c, x, y, w, 900, gray ? '#7d8790' : '#7a5236');
        if (gray) {
          rect(c, x, y, w, 10, '#c9d0d6');
          for (let gx = 0; gx < w; gx += 60) rect(c, x + gx, y, 2, 900, '#6a737b');
          for (let gy = 60; gy < 400; gy += 60) rect(c, x, y + gy, w, 2, '#6a737b');
        } else {
          rect(c, x - 4, y, w + 8, 24, '#58a845', 8);
          for (let i = 0; i < w / 34; i++) rect(c, x + i * 34 + 8, y + 18, 14, 18, '#58a845', 7);
          for (let i = 0; i < w / 50; i++) disc(c, x + 22 + i * 50, y + 74 + (i % 2) * 40, 10, '#946a48');
        }
      };
      slab(-300, 430, 590);
      slab(290, 340, 220);
      slab(510, 250, 900);
      if (gray) {
        rect(c, 90, 290, 70, 140, '#929ca5');
        rect(c, 620, 130, 90, 120, '#929ca5');
      } else {
        tree(c, 125, 432, 190);
        house(c, 665, 252, 130);
      }
      const t = time / 3.6;
      const [x] = along(steps, t);
      const at =
        x < 250
          ? [x, 430]
          : x < 330
            ? hop([250, 430], [330, 340], 60, (x - 250) / 80)
            : x < 470
              ? [x, 340]
              : x < 550
                ? hop([470, 340], [550, 250], 60, (x - 470) / 80)
                : [x, 250];
      block(at[0]!, at[1]!, { size: 58 });
    },
  },
});
