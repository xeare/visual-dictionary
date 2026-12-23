import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Tilted camera',
  summary: 'The horizon leans',
  meaning:
    'The camera is rolled to one side, so the whole world leans. It feels tense or wrong. Also called a Dutch angle.',
  ask: 'Tilt the camera (Dutch angle): roll it about 15 to 20 degrees so the horizon leans.',
  right: ['A slanted horizon', 'Everything leaning the same way'],
  wrong: ['Only the character leaning', 'A camera looking up or down'],
  searches: 'dutch angle canted slanted crooked uneasy tense tilt lean dramatic villain',
  confusedWith: ['isometric', 'diagonal-composition'],
  order: 40,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {},
    camera: ({ time, on }) => ({
      from: [0.5, 0.75, 5.6],
      at: [0.55, 1.25, 0],
      height: 3.1,
      width: 3.9,
      roll: on ? 0.3 + Math.sin(time * 0.6) * 0.03 : 0,
    }),
  },
});
