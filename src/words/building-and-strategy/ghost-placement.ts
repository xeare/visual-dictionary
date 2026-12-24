import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { line, along, pointer, house } from '../../pictures/sketch';

export default defineWord({
  name: 'Ghost placement',
  summary: 'See-through preview before you build',
  meaning:
    'While you choose where to build, a see-through copy follows the pointer: green where it fits, red where it does not. Nothing is placed until you click.',
  ask: 'Add ghost placement: a translucent copy of the building follows the cursor, snaps to valid spots, turns red where it cannot go, and becomes solid on click.',
  right: ['You see the exact size and position first', 'Red and green change instantly'],
  wrong: ['A bare cursor, so buildings land in surprising places', 'The preview hides what is underneath'],
  searches:
    'building preview blueprint transparent placement mode green red valid invalid construct fortnite rts sims place object',
  confusedWith: ['grid-snapping', 'hologram', 'range-circle'],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#86b35c',
    loop: 4,
    still: 1.9,
    frames: [0.1, 0.9, 1.9, 2.4, 3.4],
    draw({ c, ease }, time, on) {
      for (let i = 0; i < 40; i++)
        line(
          c,
          [
            [scatter(i) * 800, scatter(i + 60) * 620 - 50],
            [scatter(i) * 800 + 6, scatter(i + 60) * 620 - 66],
          ],
          5,
          '#74a14c',
        );
      house(c, 230, 300, 190);
      const at =
        time < 1
          ? along(
              [
                [90, 470],
                [260, 330],
              ],
              ease(time / 0.8),
            )
          : along(
              [
                [260, 330],
                [530, 380],
              ],
              ease((time - 1.2) / 0.9),
            );
      const placed = time > 2.3;
      const valid = Math.abs(at[0] - 230) > 185 || at[1] > 435;
      if (placed) {
        house(c, 530, 440, 190, '#f0dcb4', '#3f7fd0');
      } else if (on) {
        const tint = valid ? '#2fe06a' : '#ff3b30';
        c.fillStyle = `${tint}70`;
        c.beginPath();
        c.ellipse(at[0], at[1] + 58, 116, 30, 0, 0, 7);
        c.fill();
        c.globalAlpha = 0.62;
        house(c, at[0], at[1] + 60, 190, valid ? '#b9ffcf' : '#ffb9b0', tint);
        c.globalAlpha = 1;
      }
      const [px, py] = placed
        ? along(
            [
              [530, 380],
              [660, 480],
            ],
            ease((time - 2.6) / 0.6),
          )
        : at;
      pointer(c, px, py, 1.1);
    },
  },
});
