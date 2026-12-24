import { defineWord } from '../../dictionary/word';
import { overTerrain } from '../../pictures/terrain';

export default defineWord({
  name: 'Terracing',
  summary: 'Slopes cut into flat steps',
  meaning:
    'Smooth hills turned into a staircase of flat levels with steep edges between them, like rice fields. It gives flat ground to build on and an easy-to-read height.',
  ask: 'Add terracing: round the terrain height to a few even levels, with flat tops and steep edges in another color. Keep 5 to 8 levels, and leave ramps where players must walk up.',
  right: ['Flat tops with clear steep edges', 'You can count the levels'],
  wrong: ['Smooth rolling hills', 'Hundreds of thin steps, which looks like a bug'],
  searches:
    'rice fields stepped hills plateaus cliffs layers flat levels staircase terrain contour strategy map buildable quantized height',
  confusedWith: ['heightmap', 'erosion', 'posterization', 'fractal-noise', 'basalt-columns'],
  order: 50,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: overTerrain(
      /* glsl */ `
float height(vec2 p) {
  p += 3.1;
  float h = smoothstep(.2, .85, noise(p * 1.25) * .8 + noise(p * 2.7) * .2) * .95;
  if (on < .5) return h;
  float s = h * 7., f = fract(s);
  return (floor(s) + smoothstep(.72, 1., f)) / 7.;
}
vec3 ground(vec2 p, float h, vec3 n) { return mix(vec3(.42, .24, .1), mix(vec3(.16, .42, .1), vec3(.55, .66, .16), h), smoothstep(.45, .8, n.y)); }
`,
      'vec3(.62, .55, .3)',
    ),
  },
});
