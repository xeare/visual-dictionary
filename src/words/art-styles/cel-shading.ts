import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Cel shading',
  summary: 'Shadows in clean steps',
  meaning:
    'Light falls in two or three flat bands instead of fading smoothly, usually with a dark outline. It reads like a cartoon frame.',
  ask: 'Use cel shading: light in two or three hard-edged bands plus a dark outline, no smooth gradients.',
  right: ['Hard edges between light and shadow', 'Even ink outline'],
  wrong: ['Smooth gradients', 'Visible triangles (that is flat shading)'],
  searches: 'cartoon anime comic toon outline ink borderlands zelda bold graphic steps bands clean',
  confusedWith: [
    'comic-book',
    'ligne-claire',
    'flat-shading',
    'posterization',
    'stained-glass',
    'half-lambert',
    'matcap',
  ],
  order: 10,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: { surface: 'toon', outline: 0.034, sun: 3.2, cardSky: [0x2fb4ee, 0xb9ecff] },
    camera: { from: [2.4, 0.75, 6.9], at: [-0.28, 1.62, 0], height: 2.95, width: 3.6 },
  },
});
