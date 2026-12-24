import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Rim light',
  summary: 'Bright edge from behind',
  meaning:
    'A light behind the subject draws a bright line around its edge, lifting it off a dark background.',
  ask: 'Add a rim light: a bright light behind the subject, so its edges stand out against a darker background.',
  right: ['Thin bright edge, darker front', 'Shape readable at a glance'],
  wrong: ['Glow all over', 'An ink outline (that is cel)'],
  searches: 'glowy edges glowing outline halo backlit backlight dramatic silhouette edge moody dark heroic',
  confusedWith: [
    'cel-shading',
    'god-rays',
    'underlighting',
    'two-color-lighting',
    'outline-highlight',
    'matcap',
  ],
  order: 10,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: { sky: [0x070b1c, 0x1b2a4c], ambient: 0.13, sun: 0, backlight: 1, ground: 0.05 },
  },
});
