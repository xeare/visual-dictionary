import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Soft shadows',
  summary: 'Blurry shadow edges',
  meaning:
    'Shadows fade out at the edge, and get blurrier farther from the object. It reads as a cloudy day or a big lamp.',
  ask: 'Use soft shadows: blurry shadow edges that get softer farther from the object, like a cloudy day.',
  right: ['Sharper at the feet, blurrier far away', 'Gentle contrast'],
  wrong: ['One crisp edge (that is hard shadows)', 'No shadow at all'],
  searches: 'blurry shadow shadows gentle overcast cloudy diffuse smooth studio cozy',
  confusedWith: ['hard-shadows', 'overcast-light'],
  order: 80,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: { ambient: 0.75, sunFrom: [-5, 4.4, 2.6] },
    look: { sunSize: 1.5 },
    camera: { from: [1.1, 3.5, 6.6], at: [0.75, 0.55, -0.1], height: 3, width: 4.2 },
  },
});
