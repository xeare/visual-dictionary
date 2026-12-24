import { defineWord } from '../../dictionary/word';
import { enemyRed, rect, disc, shape, tree, house } from '../../pictures/sketch';

export default defineWord({
  name: 'Vantage point',
  summary: 'High spot overlooking what comes next',
  meaning:
    'A high place from which you can look over the area ahead before entering it: the enemies, the routes, the goal. It turns a blind walk into a plan.',
  ask: 'Add a vantage point: bring the player over a rise onto a high spot that overlooks the next area, with the goal, main routes and dangers all in view and nothing blocking them.',
  right: ['Goal and dangers are all visible from one spot', 'You arrive there before the area, not after'],
  wrong: ['A high spot with a view of nothing', 'Trees or walls hiding the important part'],
  searches:
    'overlook look over area plan ahead cliff view scouting reveal sniper hill panorama see the level before entering',
  confusedWith: ['landmark', 'scale-reference', 'aerial-perspective'],
  order: 130,
  picture: {
    kind: 'motion',
    background: '#7fb7c9',
    loop: 4.4,
    still: 2.6,
    frames: [0.2, 1, 1.8, 2.6, 3.8],
    draw({ c, block, ease, mix, clamp }, time, on) {
      disc(c, 640, 70, 40, '#fff4c4');
      rect(c, 270, 440, 1500, 900, '#5d8a4c');
      rect(c, -900, 440, 1300, 900, '#5d8a4c');
      house(c, 490, 442, 90);
      rect(c, 640, 290, 60, 150, '#6c5a7a');
      shape(
        c,
        [
          [628, 292],
          [670, 226],
          [712, 292],
        ],
        '#d9486a',
      );
      for (const x of [430, 565, 735]) block(x, 442, { size: 34, color: enemyRed });
      for (const tx of [362, 398]) tree(c, tx, 446, 170, '#36663c');
      const top = on ? 190 : 440;
      if (on)
        shape(
          c,
          [
            [-500, 500],
            [-60, 400],
            [90, 210],
            [130, 190],
            [300, 190],
            [330, 260],
            [350, 500],
          ],
          '#8a6a4c',
        );
      if (on)
        shape(
          c,
          [
            [-60, 400],
            [90, 210],
            [130, 190],
            [300, 190],
            [304, 206],
            [134, 206],
            [98, 224],
            [-50, 412],
          ],
          '#5d8a4c',
        );
      const t = ease(time / 1.9);
      const x = mix(-10, 250, t);
      const y = on ? (x < 90 ? mix(360, 210, clamp((x + 20) / 110)) : top) : 440;
      if (on && time > 1.9) {
        const seen = ease((time - 1.9) / 0.5);
        c.globalAlpha = seen;
        shape(
          c,
          [
            [290, 145],
            [760, 210],
            [900, 440],
            [470, 440],
          ],
          '#fff6b050',
        );
        c.globalAlpha = 1;
      }
      block(x, y, { size: 70 });
    },
  },
});
