import { defineWord } from '../../dictionary/word';
import { drawFigure, type Pose } from '../../pictures/figure';

const standing: Pose = {
  hip: [0, -122],
  lean: 0.02,
  feet: [
    [18, -10],
    [-26, -10],
  ],
  hands: [
    [14, -126],
    [-10, -126],
  ],
};
const lunging: Pose = {
  hip: [46, -74],
  lean: 0.42,
  feet: [
    [132, -10],
    [-74, -10],
  ],
  hands: [
    [186, -172],
    [-44, -166],
  ],
};
export default defineWord({
  name: 'Animation blending',
  summary: 'One move melts into the next',
  meaning:
    'When a character changes from one animation to another, the poses are mixed for a moment, so standing flows into running or attacking without a jump.',
  ask: 'Blend between animations: cross-fade from the current pose to the next over about 0.2 seconds instead of switching instantly, and keep feet planted during the blend.',
  right: ['You see the in-between poses', 'Feet do not jump during the change'],
  wrong: [
    'The body snapping to a new pose in one frame',
    'Mushy, floaty reactions from blends that are too long',
  ],
  searches:
    'transition snap pop between animations idle to run crossfade smooth jerky switch state change robotic lerp poses popping',
  confusedWith: ['foot-sliding', 'animation-canceling', 'easing', 'upper-lower-body-split'],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#7a3b8f',
    loop: 3,
    still: 0.78,
    frames: [0.4, 0.68, 0.8, 0.92, 1.4],
    draw(pen, time, on) {
      const { c, floor, mix, ease } = pen;
      floor(440);
      const between = (amount: number): Pose => {
        const point = (a: [number, number], b: [number, number]): [number, number] => [
          300 + mix(a[0], b[0], amount),
          440 + mix(a[1], b[1], amount),
        ];
        return {
          hip: point(standing.hip, lunging.hip),
          lean: mix(standing.lean!, lunging.lean!, amount),
          feet: [point(standing.feet[0], lunging.feet[0]), point(standing.feet[1], lunging.feet[1])],
          hands: [point(standing.hands[0], lunging.hands[0]), point(standing.hands[1], lunging.hands[1])],
        };
      };
      const there = on ? ease((time - 0.55) / 0.5) : +(time > 0.8);
      const back = on ? ease((time - 2) / 0.5) : +(time > 2.25);
      // Faint: the poses it passes through
      for (const step of on ? [0, 0.25, 0.5, 0.75, 1] : [0, 1]) drawFigure(pen, between(step), 0.2);
      drawFigure(pen, between(there - back));
      // Two bars: how much of each animation is playing
      c.fillStyle = '#0005';
      c.fillRect(180, 478, 400, 20);
      c.fillStyle = '#5ad1ff';
      c.fillRect(180, 478, 400 * (there - back), 20);
    },
  },
});
