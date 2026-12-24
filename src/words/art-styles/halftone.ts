import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Halftone',
  summary: 'Shadows made of dots',
  meaning:
    'Shading is made of printed dots that grow bigger where it is darker, like an old comic or newspaper.',
  ask: 'Use halftone shading: shadows made of regular rows of dots that get bigger where it is darker, like an old comic.',
  right: ['Regular rows of dots', 'Bigger dots in darker areas'],
  wrong: ['Random speckles (that is dithering or noise)', 'Smooth shadows'],
  searches: 'comic comics dots dotted print newspaper pop art retro manga spiderverse benday',
  confusedWith: [
    'comic-book',
    'cel-shading',
    'ligne-claire',
    'hatching',
    'dithering',
    '1-bit',
    'risograph',
    'pointillism',
    'pop-art',
    'moire',
    'perforated-metal',
  ],
  order: 90,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      surface: 'toon',
      outline: 0.034,
      sun: 3.2,
      cardSky: [0x2fb4ee, 0xb9ecff],
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 c = screen(scene(uv));
  float light = dot(c, vec3(.3, .59, .11));
  vec2 grid = mat2(.7071, -.7071, .7071, .7071) * even(uv) * 44.;
  float size = sqrt(clamp(1.08 - light * 1.25, 0., 1.)) * .74;
  float dot_ = smoothstep(size + .07, size - .07, length(fract(grid) - .5));
  vec3 paper = clamp(mix(vec3(light), c, 1.5) * 1.25 + .12, 0., 1.);
  return mix(paper, c * vec3(.3, .26, .42), dot_);
}`,
      },
    },
  },
});
