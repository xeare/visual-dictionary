import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, disc, line, hop, type Point } from '../../pictures/sketch';

export default defineWord({
  name: 'Crumbling platform',
  summary: 'Breaks soon after you land',
  meaning:
    'A platform that starts to shake and crack when you step on it, then falls apart. It keeps you moving, because standing still means falling.',
  ask: 'Add a crumbling platform: when stepped on it shakes and drops dust for about half a second, breaks and falls, then comes back after two or three seconds.',
  right: ['A clear shake warns you first', 'It returns, so a mistake can be tried again'],
  wrong: [
    'It vanishes without warning',
    'It looks the same as solid ground',
    'It never comes back and the level cannot be finished',
  ],
  searches:
    'falling platform breaks collapses shaky donut block disappearing floor unstable cracks under feet keep moving',
  confusedWith: ['moving-platform', 'fracture', 'spikes'],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#b5653f',
    loop: 3.6,
    still: 1.5,
    frames: [0.3, 0.9, 1.4, 1.75, 2.5],
    draw({ c, block }, time, on) {
      rect(c, -900, 340, 1010, 900, '#5a2a1c');
      rect(c, 650, 340, 1500, 900, '#5a2a1c');
      const spots = [215, 380, 545];
      const lands = [0.55, 1.1, 1.65];
      for (const [i, x] of spots.entries()) {
        const since = time - lands[i]!;
        const shaking = on && since > 0 && since < 0.45;
        const fell = on ? Math.max(0, since - 0.45) : 0;
        const shiver = shaking ? Math.sin(since * 70) * 5 : 0;
        for (let k = 0; k < 4; k++) {
          const spin = fell * (scatter(i * 4 + k) - 0.5) * 7;
          c.save();
          c.translate(
            x - 48 + k * 32 + shiver + (k - 1.5) * fell * 40,
            356 + 900 * fell * fell * (0.8 + scatter(k + i) * 0.4),
          );
          c.rotate(spin);
          rect(c, -16, -16, 32, 34, k % 2 ? '#f0c58a' : '#e3b273', 3);
          c.restore();
        }
        if (on && since > 0 && !fell)
          line(
            c,
            [
              [x - 20 + shiver, 342],
              [x - 6 + shiver, 356],
              [x - 14 + shiver, 372],
            ],
            5,
            '#5a2a1c',
          );
        if (shaking)
          for (let k = 0; k < 6; k++)
            disc(c, x - 50 + k * 20, 384 + ((since * 160 + k * 23) % 60), 6, '#ffe2b8a0');
      }
      const stops: Point[] = [
        [50, 340],
        [215, 340],
        [380, 340],
        [545, 340],
        [710, 340],
      ];
      const leaves = [0.2, 0.75, 1.3, 1.85];
      let at: Point = stops[0]!;
      for (const [i, leave] of leaves.entries())
        if (time > leave) at = hop(stops[i]!, stops[i + 1]!, 80, (time - leave) / 0.35);
      block(at[0], at[1], { size: 62 });
    },
  },
});
