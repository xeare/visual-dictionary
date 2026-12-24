import { defineWord } from '../../dictionary/word';
import { rect, line, hop, type Point } from '../../pictures/sketch';

export default defineWord({
  name: 'Moving platform',
  summary: 'Floor that carries you across',
  meaning:
    'A piece of floor that travels back and forth on a fixed route. Whoever stands on it is carried along, so crossing the gap becomes a matter of timing.',
  ask: 'Add a moving platform: it travels a fixed route, slows gently at each end, pauses about half a second there, and carries whoever stands on it without sliding.',
  right: ['The rider stays put relative to the platform', 'A short wait at each end'],
  wrong: [
    'The platform slides away from under your feet',
    'Riders jitter or lag behind it',
    'Sudden full-speed turns',
  ],
  searches:
    'floating platform elevator lift back and forth ride across gap player slides off sticks to platform mario',
  confusedWith: ['one-way-platform', 'crumbling-platform', 'path-following', 'conveyor-belt'],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#4aa3a0',
    loop: 5,
    still: 1.7,
    frames: [0.3, 1.1, 1.8, 2.6, 3.6],
    draw({ c, block, ease, mix, clamp }, time, on) {
      rect(c, -900, 380, 1070, 900, '#1f4f58');
      rect(c, 590, 380, 1500, 900, '#1f4f58');
      const travel = on ? ease((time - 1) / 1.5) - ease((time - 3.4) / 1.4) : 0;
      const px = 245 + travel * 270;
      if (on)
        line(
          c,
          [
            [245, 397],
            [515, 397],
          ],
          6,
          '#ffffff80',
          [2, 16],
        );
      rect(c, px - 65, 380, 130, 34, '#ffe9c0', 10);
      rect(c, px - 65, 400, 130, 14, '#c9975a', 7);
      let at: Point = [mix(40, 120, clamp(time / 0.35)), 380];
      if (time > 0.35) at = hop([120, 380], [245, 380], 80, (time - 0.35) / 0.45);
      if (time > 0.8) at = [px, 380];
      if (on && time > 2.55) at = hop([515, 380], [660, 380], 80, (time - 2.55) / 0.5);
      if (!on && time > 1.6) {
        const t = time - 1.6;
        at = [245 + 230 * Math.min(t, 0.9), 380 - 330 * t + 620 * t * t];
      }
      block(at[0], at[1], { size: 72 });
    },
  },
});
