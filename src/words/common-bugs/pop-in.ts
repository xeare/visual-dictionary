import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, line, shape, tree, house } from '../../pictures/sketch';

export default defineWord({
  name: 'Pop-in',
  summary: 'Scenery suddenly appears ahead',
  meaning:
    'Trees, buildings or shadows switch on abruptly as you get near, instead of being there from the start. The eye catches every sudden change.',
  ask: 'Fix the pop-in: raise the draw distance, load ahead of the player, fade objects in over half a second, and hide the limit behind fog. The "with" picture shows the problem.',
  right: ['After the fix, you never see the moment something appears', 'Far scenery is simple but present'],
  wrong: ['Trees blinking into existence in plain view', 'Shapes snapping to a more detailed version'],
  searches:
    'objects appear out of nowhere draw distance render distance trees pop up suddenly loading streaming open world lod',
  confusedWith: ['level-of-detail', 'dithered-fade', 'distance-fog', 'skeleton-loading'],
  order: 100,
  picture: {
    kind: 'motion',
    background: '#a9d6e5',
    loop: 4,
    still: 3.3,
    frames: [0.3, 1, 1.7, 2.4, 3.3],
    draw({ c, block, clamp }, time, on) {
      const view = time * 170;
      shape(
        c,
        [
          [-100, 420],
          [190, 200],
          [480, 420],
        ],
        '#8fbfd0',
      );
      shape(
        c,
        [
          [360, 420],
          [620, 160],
          [960, 420],
        ],
        '#8fbfd0',
      );
      rect(c, -900, 400, 3000, 900, '#6fae5c');
      for (let i = 0; i < 14; i++) {
        const x = i * 118 + 60 - view;
        const appears = 500 - scatter(i) * 40;
        if (on && x > appears) continue;
        const fresh = on ? clamp(1 - (appears - x) / 45) : 0;
        if (i % 4 === 2) house(c, x, 410, 150);
        else tree(c, x, 410, 190 + scatter(i + 5) * 50, '#2f7f4a');
        if (fresh > 0) {
          c.globalAlpha = fresh;
          for (const a of [-2.4, -1.9, -1.24, -0.74])
            line(
              c,
              [
                [x + Math.cos(a) * 110, 310 + Math.sin(a) * 120],
                [x + Math.cos(a) * 145, 310 + Math.sin(a) * 158],
              ],
              9,
              '#fff',
            );
          c.globalAlpha = 1;
        }
      }
      rect(c, -900, 440, 3000, 900, '#5a964a');
      block(180, 470 - Math.abs(Math.sin(time * 9)) * 14, { size: 84 });
    },
  },
});
