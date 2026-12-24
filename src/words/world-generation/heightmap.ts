import { defineWord } from '../../dictionary/word';
import { overTerrain } from '../../pictures/terrain';

export default defineWord({
  name: 'Heightmap',
  summary: 'Gray picture turned into hills',
  meaning:
    'A black and white picture used as a landscape: the brighter a spot is, the higher the ground there. White becomes peaks and black becomes valleys.',
  ask: 'Build the terrain from a heightmap: raise a fine grid of points by the brightness of a grayscale image, with 16 bits of precision so slopes stay smooth.',
  right: ['Bright spots are peaks and dark spots are valleys', 'Smooth slopes without steps'],
  wrong: [
    'Stair steps from too little precision',
    'Caves or overhangs, which it cannot make',
    'A flat picture of hills',
  ],
  searches:
    'terrain from image grayscale elevation landscape displacement black and white picture mountains generate ground raise',
  confusedWith: ['displacement', 'perlin-noise', 'terracing', 'erosion'],
  order: 40,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: overTerrain(
      /* glsl */ `
float level(vec2 p) { p += 7.3; return smoothstep(.2, .8, noise(p * 1.35) * .74 + noise(p * 2.9) * .22 + noise(p * 6.) * .05); }
float height(vec2 p) { return on > .5 ? level(p) * .95 : .12; }
vec3 ground(vec2 p, float h, vec3 n) { float v = level(p); return vec3(.02 + .85 * v * v); }
`,
      'vec3(.5, .2, .1)',
    ),
  },
});
