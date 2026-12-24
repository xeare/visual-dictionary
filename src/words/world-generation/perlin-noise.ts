import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Perlin noise',
  summary: 'Random but smooth, like clouds',
  meaning:
    'A way to make randomness that changes gently from place to place, instead of jumping at every point. It is the starting point for hills, clouds, caves and wobbly movement.',
  ask: 'Use Perlin noise for the variation: smooth gradient noise where neighboring points have similar values, sampled by position with a fixed seed so it looks the same every time.',
  right: ['Soft blobs of similar size with no visible grid', 'The same seed gives the same picture'],
  wrong: ['Static like an old television (that is white noise)', 'Visible squares or repeating patches'],
  searches:
    'smooth random coherent gradient simplex noise procedural generation clouds blobs static too random natural variation',
  confusedWith: ['fractal-noise', 'film-grain', 'heightmap', 'cellular-automata-caves', 'procedural-texture'],
  order: 10,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float gradient(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  float v[4];
  for (int k = 0; k < 4; k++) {
    vec2 g = vec2(k & 1, k >> 1);
    float a = 6.2832 * hash(i + g + 40.);
    v[k] = dot(vec2(cos(a), sin(a)), f - g);
  }
  return mix(mix(v[0], v[1], u.x), mix(v[2], v[3], u.x), u.y);
}
vec3 picture(vec2 p) {
  float v = on > .5 ? smoothstep(-.52, .52, gradient(p * 3.2 + 5.)) : hash(floor(p * 60.) + 90.);
  return mix(vec3(.004, .006, .02), vec3(.95, .96, 1.), v * v);
}
`,
  },
});
