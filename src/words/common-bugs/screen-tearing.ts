import { defineWord } from '../../dictionary/word';
import { rect } from '../../pictures/sketch';

export default defineWord({
  name: 'Screen tearing',
  summary: 'Picture splits along a flat line',
  meaning:
    'The screen shows the top of one frame and the bottom of the next at the same time, so upright things break apart along a horizontal line whenever the view moves sideways.',
  ask: 'Fix the screen tearing: turn on vertical sync or variable refresh so a new frame is shown only between screen refreshes. The "with" picture shows the problem.',
  right: ['After the fix, pillars stay unbroken when the view turns fast', 'Movement stays even'],
  wrong: ['A sideways break in every upright line', 'Colored blocks and noise (that is a glitch effect)'],
  searches:
    'vsync tear line horizontal split image broken in half when turning camera frame out of sync gsync freesync cut',
  confusedWith: ['glitch', 'jitter', 'ghosting'],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#dfe8ee',
    loop: 3,
    still: 1,
    frames: [0.3, 0.9, 1.5, 2.1, 2.7],
    draw({ c }, time, on) {
      const paint = (view: number) => {
        rect(c, -900, -300, 3000, 1200, '#bcd8e6');
        rect(c, -900, 430, 3000, 600, '#75685c');
        for (let i = -1; i < 12; i++) {
          const x = i * 230 - (view % 460);
          rect(c, x, -300, 92, 750, i % 2 ? '#c65a42' : '#2f5f86');
          rect(c, x + 14, -300, 16, 750, '#ffffff40');
          rect(c, x - 14, 420, 120, 34, '#3a342e');
        }
      };
      const view = time * 460;
      paint(view);
      if (on) {
        const tear = 90 + ((time * 0.31) % 1) * 330;
        c.save();
        c.beginPath();
        c.rect(-900, tear, 3000, 1200);
        c.clip();
        paint(view + 58);
        c.restore();
      }
    },
  },
});
