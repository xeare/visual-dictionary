import { defineWord } from '../../dictionary/word';
import { rect, disc, write, item } from '../../pictures/sketch';

export default defineWord({
  name: 'Toast notification',
  summary: 'Message slides in, then leaves',
  meaning:
    'A small message slides in at the edge of the screen, stays a few seconds and slides away by itself. You notice it, but nothing stops and nothing needs clicking.',
  ask: 'Add a toast notification: slide a small panel in from a screen corner in about 0.25 seconds, keep it for 3 seconds, then slide it out. Stack several, and never block input or the center.',
  right: ['Play continues underneath', 'It leaves on its own'],
  wrong: ['A window that must be clicked away', 'Messages piling up over the action'],
  searches:
    'achievement unlocked popup message corner snackbar alert slide in quest updated autosave xbox steam banner',
  confusedWith: ['dialogue-box', 'tooltip', 'level-up-burst'],
  order: 96,
  picture: {
    kind: 'motion',
    background: '#5f8fd9',
    loop: 4,
    still: 1.4,
    frames: [0.2, 0.55, 1.4, 2.7, 3.6],
    draw({ c, block, ease, mix }, time, on) {
      for (let i = -1; i < 9; i++) disc(c, i * 190 - ((time * 160) % 190), 330, 70, '#7ba6e6');
      rect(c, -900, 430, 3000, 900, '#2c4f8f');
      for (let i = -1; i < 9; i++) rect(c, i * 150 - ((time * 260) % 150), 452, 70, 16, '#4a70b5', 8);
      block(250, 430 - Math.abs(Math.sin(time * 8)) * 20, { size: 110 });
      if (!on) return;
      const slide = ease((time - 0.4) / 0.28) - ease((time - 3.1) / 0.28);
      if (slide <= 0) return;
      const x = mix(800, 330, slide);
      rect(c, x, 26, 400, 124, '#141c2b', 22);
      rect(c, x, 26, 14, 124, '#ffd75e', 6);
      disc(c, x + 76, 88, 42, '#ffd75e');
      item(c, 'gem', x + 76, 90, 54);
      write(c, 'Achievement', x + 134, 66, 26, '#a9bbd8', { align: 'left' });
      write(c, 'First gem!', x + 134, 108, 42, '#fff', { align: 'left' });
    },
  },
});
