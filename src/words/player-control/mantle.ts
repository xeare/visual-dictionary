import { defineWord } from '../../dictionary/word';
import { stances, blendStance, drawFighter, type Stance } from '../../pictures/fight';
import { rect, line, runningStance, type Point } from '../../pictures/sketch';

/** Halfway up: legs tucked against the wall. */
const climbing: Stance = {
  ...stances.crouch,
  hip: 92,
  lean: 0.55,
  feet: [
    [14, 26],
    [-30, 8],
  ],
};
/** On top, folded over the hands. */
const over: Stance = {
  ...stances.crouch,
  hip: 50,
  lean: 0.9,
  feet: [
    [26, 0],
    [-14, 8],
  ],
};

export default defineWord({
  name: 'Mantle',
  summary: 'Climbs over a chest-high wall smoothly',
  meaning:
    'Running at a wall about chest high, the character plants their hands and swings up and over it in one movement, without stopping. It is quicker than hanging from a ledge.',
  ask: 'Add a mantle: when running into an obstacle between waist and head height, plant the hands on its edge and pull up and over in about 0.5 seconds, keeping most of the speed.',
  right: ['Hands stay on the edge while the body passes over', 'Running continues right after'],
  wrong: [
    'Stopping at a wall anyone could climb',
    'Floating up with no hand contact',
    'Hanging first (that is a ledge grab)',
  ],
  searches:
    'vault over climb onto box parkour low wall hop over obstacle call of duty apex hurdle automatic climb',
  confusedWith: ['ledge-grab', 'ground-slide', 'ladder'],
  order: 82,
  picture: {
    kind: 'motion',
    background: '#86a878',
    loop: 2.6,
    still: 1,
    frames: [0.3, 0.72, 0.9, 1.1, 1.9],
    draw(pen, time, on) {
      const { c, ease, mix, clamp } = pen;
      const [ground, edge, top] = [450, 350, 322];
      rect(c, -900, ground, 3000, 900, '#3a5132');
      rect(c, edge, top, 1200, 300, '#4c6842');
      rect(c, edge, top, 1200, 13, '#d5e8b8');
      const size = 0.84;
      const [reaches, lands] = [0.72, 1.18];
      let [x, feet] = [40 + time * 350, ground];
      let pose = runningStance(time * 1.9);
      if (time > reaches) {
        if (on) {
          const part = clamp((time - reaches) / (lands - reaches));
          x = part < 0.5 ? mix(292, 318, part * 2) : mix(318, 384, part * 2 - 1);
          feet = mix(ground, top, ease(part * 1.1));
          pose =
            part < 0.5
              ? blendStance(runningStance(reaches * 1.9), climbing, ease(part * 2))
              : blendStance(climbing, over, ease(part * 2 - 1));
          // The hands hold the edge until the feet are on top
          const shoulder: Point = [
            x + Math.sin(pose.lean) * 74 * size,
            feet - (pose.hip + Math.cos(pose.lean) * 74) * size,
          ];
          const grip = (at: number): Point => [(at - shoulder[0]) / size, (shoulder[1] - top - 4) / size];
          pose.hands = [grip(edge + 24), grip(edge + 8)];
          if (time > lands) {
            const since = time - lands;
            x = 384 + since * 330;
            feet = top;
            pose = blendStance(pose, runningStance(time * 1.9), ease(since / 0.22));
          }
        } else {
          x = 292;
          pose = {
            ...stances.guard,
            hands: [
              [52, -20],
              [48, -34],
            ],
          };
        }
      }
      if (on && time > reaches)
        line(
          c,
          [
            [292, 350],
            [330, 268],
            [420, 230],
          ],
          7,
          '#ffffff90',
          [2, 16],
        );
      drawFighter(pen, x, feet, pose, { size, sword: 0 });
    },
  },
});
