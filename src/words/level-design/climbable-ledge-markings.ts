import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, shape, write, hop, type Point } from '../../pictures/sketch';

const holds: Point[] = [
  [180, 390],
  [300, 310],
  [430, 240],
  [330, 160],
  [470, 80],
];
const plainRocks: Point[] = [
  [120, 250],
  [580, 330],
  [610, 170],
  [180, 120],
  [560, 430],
  [380, 410],
];

export default defineWord({
  name: 'Climbable ledge markings',
  summary: 'Painted edges say climb here',
  meaning:
    'Edges you can grab get one consistent mark, often yellow paint, worn stone or a scrap of cloth, so you can tell them apart from the cliff that is only scenery.',
  ask: 'Add climbable ledge markings: give every grabbable edge the same worn paint or scuffed stone, in one color used for nothing else, and never mark an edge that cannot be climbed.',
  right: ['The route up can be read at a glance', 'Every marked edge really can be climbed'],
  wrong: ['Marks on edges you cannot reach', 'Bright paint on every rock, even with one way to go'],
  searches:
    'yellow paint ledge climb where can i climb white edges uncharted tomb raider handhold grabbable rock face cliff route',
  confusedWith: ['signposting', 'ledge-grab', 'accent-color'],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#9cc3cf',
    loop: 4.4,
    still: 1.7,
    frames: [0.2, 1.2, 2.1, 3, 4],
    draw({ c, block, clamp }, time, on) {
      rect(c, 60, -900, 640, 2400, '#6f6a72');
      for (let i = 0; i < 26; i++) {
        const [x, y] = [70 + scatter(i) * 560, scatter(i + 50) * 560 - 30];
        shape(
          c,
          [
            [x, y],
            [x + 50, y + 14],
            [x + 34, y + 50],
            [x - 8, y + 34],
          ],
          i % 2 ? '#67626a' : '#77727a',
        );
      }
      rect(c, -900, 480, 3000, 900, '#4d6b46');
      for (const [i, [x, y]] of [...holds, ...plainRocks].entries()) {
        rect(c, x - 54, y + 8, 108, 30, '#4a454d', 6);
        rect(c, x - 54, y, 108, 20, '#8f8992', 6);
        if (on && i < holds.length) {
          rect(c, x - 54, y - 2, 108, 15, '#ffd21f', 5);
          for (const d of [-36, -6, 28]) rect(c, x + d, y + 8, 12, 14 + scatter(i + d) * 12, '#ffd21f', 5);
        }
      }
      const spots: Point[] = on
        ? [[90, 480], ...holds]
        : [[90, 480], holds[0]!, plainRocks[5]!, holds[0]!, [90, 480], holds[0]!];
      const step = Math.min(time / 0.8, spots.length - 1.001);
      const i = Math.floor(step);
      const [x, y] = hop(spots[i]!, spots[i + 1]!, 46, clamp((step - i) / 0.6));
      block(x, y, { size: 62 });
      if (!on && step - i > 0.6) write(c, '?', x, y - 92, 50, '#fff', { edge: true });
    },
  },
});
