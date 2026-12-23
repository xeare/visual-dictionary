import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Flat shading',
  summary: 'Every triangle shows',
  meaning:
    'Each triangle gets one solid tone, so round things look cut from paper or crystal. The model is the same; only the smoothing is off.',
  ask: 'Use flat shading: one solid tone per triangle so the facets show, with no smoothing and no outline.',
  right: ['Crisp facets', 'One tone per triangle'],
  wrong: ['Outlines', 'Stepped shadows across a smooth surface (that is cel)'],
  searches: 'low poly lowpoly facets faceted triangles polygon crystal papercraft origami geometric angular',
  confusedWith: ['cel-shading', 'wireframe', 'blueprint', 'flat-vector', 'cubism', 'papercraft'],
  order: 20,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: { surface: 'faceted', ambient: 0.7, sun: 3.9, cardSky: [0xf08a78, 0xffd9b0] },
  },
});
