import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Line art',
  summary: 'Only outlines, no shading',
  meaning: 'Just the outlines on a plain background. No color, no shadow, like a coloring book.',
  ask: 'Use line art: clean even outlines on a plain background, with no fill color and no shading.',
  right: ['Clean, even outlines', 'Empty shapes inside'],
  wrong: ['Filled color (that is cel shading)', 'Shading made of many lines (that is hatching)'],
  searches: 'outline outlines ink drawing coloring book sketch blueprint wireframe black white lines contour',
  confusedWith: [
    'cel-shading',
    'hatching',
    'wireframe',
    'blueprint',
    'woodcut',
    'manga',
    'pencil-sketch',
    'outline-highlight',
    'chalkboard',
    'vector-arcade',
  ],
  order: 80,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: { surface: 'white', outline: 0.034, sky: [0xffffff, 0xffffff] },
  },
});
