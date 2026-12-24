import { defineWord } from '../../dictionary/word';
import { rect, disc, shape, along, plan } from '../../pictures/sketch';
import { drawFromAbove } from '../../pictures/top-down';

export default defineWord({
  name: 'Safe room',
  summary: 'Warm room enemies never enter',
  meaning:
    'A place where nothing can hurt you, usually with a save point, supplies and calm music. The break makes the next stretch feel scary again.',
  ask: 'Add a safe room between dangerous stretches: warm light, a save point, one clear door, and enemies that never enter and give up the chase at the doorway.',
  right: ['Enemies stop at the door, every time', 'It looks and sounds calmer than outside'],
  wrong: ['An attack inside it, even once', 'Looking just like every other room'],
  searches:
    'save room checkpoint resident evil bonfire rest area typewriter breather calm haven enemies cannot come in pacing',
  confusedWith: ['arena', 'leash-range', 'practical-lights'],
  order: 140,
  picture: {
    kind: 'motion',
    background: '#171c26',
    loop: 4.6,
    still: 2.4,
    frames: [0.3, 1.2, 2.1, 3, 4.1],
    draw(pen, time, on) {
      const { c, clamp } = pen;
      plan(c, [[-300, 200, 730, 120]], '#4b5566', '#080b10');
      plan(c, [[440, 90, 270, 340]], on ? '#c98f58' : '#4b5566', '#080b10');
      rect(c, 425, 200, 30, 120, on ? '#c98f58' : '#4b5566');
      if (on) {
        for (const r of [98, 80]) disc(c, 610, 250, r, '#ffd07a30');
        rect(c, 580, 350, 90, 50, '#7a4a2a', 6);
        rect(c, 600, 356, 50, 34, '#ffe9b0', 4);
        disc(c, 610, 230, 26, '#7a3a1c');
        shape(
          c,
          [
            [592, 236],
            [610, 188 + Math.sin(time * 6) * 5],
            [628, 236],
          ],
          '#ff9a2e',
        );
        shape(
          c,
          [
            [600, 236],
            [610, 208 + Math.sin(time * 7) * 4],
            [620, 236],
          ],
          '#fff0a0',
        );
      }
      const run = clamp(time / 2.2);
      const [x, y, facing] = along(
        [
          [60, 260],
          [470, 260],
          [530, 310],
        ],
        run,
      );
      for (const [i, dy] of [-28, 30, 0].entries()) {
        const far = -60 - i * 66 + time * 215;
        const stop = on ? 386 - i * 58 : 480 - i * 60;
        const turned = on && time > 3.2 ? Math.PI : 0;
        const back = on ? Math.max(0, time - 3.4) * 150 : 0;
        drawFromAbove(pen, Math.min(far, stop) - back, 260 + dy, turned, { size: 29, color: '#a45be0' });
      }
      drawFromAbove(pen, x, y, run < 1 ? facing : Math.PI + 0.3, { size: 30, hurt: !on && time > 2.9 });
    },
  },
});
