import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { enemyRed, rect, tree, house } from '../../pictures/sketch';

export default defineWord({
  name: 'Whip pan',
  summary: 'Camera snaps sideways in a blur',
  meaning:
    'The camera swings so fast from one thing to another that everything between smears into streaks. It joins two moments with a jolt of energy, and can hide a cut.',
  ask: 'Add a whip pan: swing the camera to the new subject in about 0.25 seconds, with strong sideways motion blur in the middle, then settle with a tiny overshoot.',
  right: ['Horizontal streaks only while turning', 'Sharp at both ends'],
  wrong: [
    'A hard cut with nothing between',
    'A slow pan that lets you see everything',
    'Blur that keeps going after it stops',
  ],
  searches:
    'swish pan fast camera turn blur transition edgar wright hot fuzz snap to side quick swing streaks scene change',
  confusedWith: ['motion-blur', 'room-by-room-camera', 'crash-zoom'],
  order: 124,
  picture: {
    kind: 'motion',
    background: '#d9d2b8',
    loop: 3,
    still: 1.06,
    frames: [0.6, 1.06, 1.13, 1.22, 2],
    draw({ c, block, clamp }, time, on) {
      const [start, span] = [1, 0.28];
      const at = (t: number) => {
        const p = clamp((t - start) / span);
        const settle =
          t > start + span ? Math.exp(-(t - start - span) * 12) * Math.sin((t - start - span) * 26) * 30 : 0;
        return 1700 * p * p * (3 - 2 * p) + settle;
      };
      const view = on ? at(time) : time < start + span / 2 ? 0 : 1700;
      const speed = on ? Math.abs(at(time + 0.012) - at(time - 0.012)) : 0;
      const copies = speed > 25 ? 26 : 1;
      for (let i = 0; i < copies; i++) {
        c.save();
        c.globalAlpha = 1 / (i + 1);
        c.translate(-view + (copies > 1 ? (i / (copies - 1) - 0.5) * speed * 2.6 : 0), 0);
        rect(c, -900, -200, 1900, 900, '#cfe3ea');
        rect(c, 1000, -200, 3000, 900, '#f2c6a6');
        rect(c, -900, 420, 5000, 600, '#8a7a5c');
        for (let k = 0; k < 9; k++)
          rect(
            c,
            560 + k * 130,
            120 + scatter(k) * 160,
            84,
            420,
            ['#b5533c', '#3f7f9a', '#e0a93c', '#5c8f4f'][k % 4]!,
          );
        tree(c, 130, 424, 260);
        house(c, 2310, 424, 230);
        block(380, 424, { size: 150 });
        block(2060, 424, { size: 150, color: enemyRed });
        c.restore();
      }
    },
  },
});
