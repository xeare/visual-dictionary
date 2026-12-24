import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Over the shoulder',
  summary: 'Close behind, off to one side',
  meaning:
    'The camera sits just behind the character and a little to one side, so they fill one edge of the screen and leave the middle free for aiming.',
  ask: 'Use an over-the-shoulder camera: about 1.5 meters behind and half a meter to the right of the character, so they fill the left third and the center stays clear for aiming.',
  right: ['The character is large but never in the middle', 'What they face is clearly visible'],
  wrong: ["The character's back covering what you aim at", 'So far away that aiming is vague'],
  searches:
    'third person shooter camera resident evil 4 gears of war god of war behind character close aim view side shoulder cam',
  confusedWith: ['first-person', 'follow-camera', 'rule-of-thirds'],
  order: 13,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {},
    camera({ on }) {
      return on
        ? { from: [-2.7, 2.05, 1.35], at: [3.2, 1.2, 0.15], height: 4, width: 4.6 }
        : { from: [-5.6, 2.9, 0.6], at: [2, 0.7, -0.2], height: 4, width: 4.6 };
    },
  },
});
