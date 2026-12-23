import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Hard shadows',
  summary: 'Crisp shadow edges',
  meaning: 'Shadows have a sharp, clean edge. It reads as strong sun or a single small lamp.',
  ask: 'Use hard shadows: crisp, sharp shadow edges with strong contrast, like direct sun.',
  right: ['Sharp edge all the way along', 'Strong contrast'],
  wrong: ['Edges that blur with distance (that is soft shadows)'],
  searches: 'sharp crisp harsh sun noon shadow shadows strong contrast desert',
  confusedWith: ['soft-shadows', 'blocky-shadows'],
  order: 70,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: { ambient: 0.75, sunFrom: [-5, 4.4, 2.6] },
    look: {},
    opposite: { sunSize: 1.5 },
    camera: { from: [1.1, 3.5, 6.6], at: [0.75, 0.55, -0.1], height: 3, width: 4.2 },
  },
});
