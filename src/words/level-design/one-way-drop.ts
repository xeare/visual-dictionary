import { defineWord } from '../../dictionary/word';
import { rect, line, write, hop, type Point } from '../../pictures/sketch';

export default defineWord({
  name: 'One-way drop',
  summary: 'Easy to jump down, impossible back',
  meaning:
    'A ledge too high to climb back up. Once you jump down you are committed, which lets a level push you forward, or keep a boss room free of wandering back.',
  ask: 'Add a one-way drop: a ledge about twice as high as the player can jump, safe to fall from, with a way onward below so nobody gets stuck.',
  right: ['It clearly looks too high to climb', 'There is always another way out below'],
  wrong: [
    'A drop that turns out to be deadly',
    'Being stuck at the bottom',
    'A ledge that is just barely too high, so people keep trying',
  ],
  searches:
    'ledge cannot go back point of no return jump down cliff valve one way level flow commit no backtracking',
  confusedWith: ['shortcut-loop', 'one-way-platform', 'gated-area'],
  order: 120,
  picture: {
    kind: 'motion',
    background: '#c98a5e',
    loop: 4.4,
    still: 1.5,
    frames: [0.3, 1.1, 1.6, 2.6, 3.6],
    draw({ c, block, mix }, time, on) {
      rect(c, -900, 200, 1230, 1200, '#6a3b26');
      rect(c, -900, 200, 1230, 16, '#8fbf5a');
      rect(c, 330, 450, 1500, 900, '#6a3b26');
      rect(c, 330, 450, 1500, 16, '#8fbf5a');
      if (!on)
        for (let i = 0; i < 4; i++) {
          rect(c, 330 + i * 60, 250 + i * 50, 60, 400, '#6a3b26');
          rect(c, 330 + i * 60, 250 + i * 50, 60, 12, '#8fbf5a');
        }
      let at: Point;
      if (on) {
        if (time < 1) at = [mix(120, 290, time), 200];
        else if (time < 1.7)
          at = [mix(290, 470, (time - 1) / 0.7), 200 - 190 * (time - 1) + 780 * (time - 1) ** 2];
        else if (time < 2.1) at = [mix(470, 390, (time - 1.7) / 0.4), 450];
        else at = hop([390, 450], [390, 450], 105, ((time - 2.1) % 0.75) / 0.6);
        at[1] = Math.min(at[1], 450);
        line(
          c,
          [
            [362, 445],
            [362, 350],
          ],
          7,
          '#ffffffb0',
          [2, 15],
        );
        if (time > 2.1) write(c, '✕', 362, 265, 54, '#fff');
      } else {
        const there = time < 2.2 ? time / 2.2 : 2 - time / 2.2;
        const x = mix(120, 640, there);
        const level = x < 330 ? 0 : Math.min(5, Math.floor((x - 330) / 60) + 1);
        at = [x, 200 + level * 50];
      }
      block(at[0], at[1], { size: 68 });
    },
  },
});
