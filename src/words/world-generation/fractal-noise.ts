import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Fractal noise',
  summary: 'Big shapes with ever finer detail',
  meaning:
    'Several layers of smooth noise added together, each one finer and fainter than the last. Big shapes gain rough edges, which is what makes coastlines and mountains look real.',
  ask: 'Use fractal noise: add 5 or 6 layers of smooth noise, each at twice the frequency and half the strength of the one before, so large shapes get rough natural edges.',
  right: ['Detail at every size, from bays to pebbles', 'Large shapes still lead'],
  wrong: ['Smooth round blobs, which means one layer only', 'Fine layers so strong that it turns to static'],
  searches:
    'fbm octaves fractal brownian motion layered noise rough coastline too smooth blobs lacunarity persistence island generator detail',
  confusedWith: ['perlin-noise', 'terracing', 'erosion', 'biome-blending', 'procedural-texture'],
  order: 20,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  vec2 q = p * 1.25 + vec2(3.7, 8.2);
  float h = 0., size = .5;
  int layers = on > .5 ? 7 : 1;
  for (int i = 0; i < 7; i++) {
    if (i >= layers) break;
    h += (noise(q) - .5) * size;
    q = q * mat2(1.6, 1.2, -1.2, 1.6) + 11.;
    size *= .5;
  }
  h = h * 2. + .12 - .28 * dot(p, p) * .5;
  vec3 sea = mix(vec3(.01, .09, .24), vec3(.04, .42, .5), smoothstep(-.6, 0., h));
  vec3 land = mix(vec3(.82, .68, .36), vec3(.13, .37, .1), smoothstep(.02, .07, h));
  land = mix(land, vec3(.3, .26, .2), smoothstep(.2, .32, h));
  land = mix(land, vec3(.95), smoothstep(.38, .44, h));
  return mix(sea, land, smoothstep(-.004, .004, h));
}
`,
  },
});
