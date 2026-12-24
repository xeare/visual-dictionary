import { defineWord } from '../../dictionary/word';
import { rect, disc, line, shape } from '../../pictures/sketch';

export default defineWord({
  name: 'Conveyor belt',
  summary: 'Floor that drags you along',
  meaning:
    'A moving floor that pushes everything on it one way. Walking with it makes you fast; walking against it barely keeps you in place.',
  ask: 'Add a conveyor belt: it adds a constant speed, about half of walking speed, to anything standing on it. Move the surface stripes at exactly that speed so the direction is obvious.',
  right: ['The stripes move exactly as fast as what they carry', 'Standing still still moves you'],
  wrong: ['Stripes sliding while boxes stay put', 'Stripes and boxes at different speeds'],
  searches:
    'treadmill factory moving floor pushes player boxes assembly line slides sideways belt direction arrows',
  confusedWith: ['moving-platform', 'scrolling-texture', 'conveyor-chain'],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#5d6b78',
    loop: 4,
    still: 1.4,
    frames: [0.2, 1, 1.8, 2.6, 3.6],
    draw({ c, block }, time, on) {
      const moved = on ? time * 150 : 0;
      rect(c, -900, 470, 3000, 900, '#29323b');
      rect(c, 60, 370, 640, 64, '#1c2228', 32);
      c.save();
      c.beginPath();
      c.roundRect(60, 370, 640, 64, 32);
      c.clip();
      for (let i = -3; i < 13; i++) {
        const x = 60 + i * 70 + (moved % 70);
        shape(
          c,
          [
            [x, 370],
            [x + 24, 370],
            [x + 40, 402],
            [x + 24, 434],
            [x, 434],
            [x + 16, 402],
          ],
          '#f2b632',
        );
      }
      c.restore();
      for (const x of [92, 250, 380, 510, 668]) {
        disc(c, x, 402, 20, '#8b99a6');
        line(
          c,
          [
            [x, 402],
            [x + Math.cos(moved / 32) * 15, 402 + Math.sin(moved / 32) * 15],
          ],
          6,
          '#29323b',
        );
      }
      for (const start of [90, 440]) {
        const x = start + moved;
        const over = Math.max(0, x - 690);
        const y = 370 + (over ? over * over * 0.02 : 0);
        if (start === 90) block(x, y, { size: 82 });
        else {
          rect(c, x - 36, y - 72, 72, 72, '#c08a50', 5);
          rect(c, x - 8, y - 72, 16, 72, '#e8c48c');
        }
      }
    },
  },
});
