import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Water reflections',
  summary: 'The shore mirrored, slightly wavy',
  meaning:
    'Calm water shows an upside-down copy of the sky and shore, stretched and broken up by small waves. It is clearest when you look across the water, not straight down.',
  ask: 'Add water reflections: mirror the sky and shoreline in the water, stretched vertically and broken up by small waves, stronger at shallow angles.',
  right: ['The copy lines up with the shore', 'Broken up by waves, more so close to you'],
  wrong: ['A perfect mirror with no movement', 'Only sky reflected, with the shore missing'],
  searches:
    'lake mirror water surface reflection shore mountains calm water river upside down planar flat blue water',
  confusedWith: ['mirror-reflections', 'ripples', 'glossy-reflections', 'puddles'],
  order: 30,
  picture: {
    kind: 'painted',
    still: 1,
    glsl: /* glsl */ `
vec3 shore(vec2 p) {
  vec3 c = mix(vec3(1., .72, .5), vec3(.3, .45, .72), smoothstep(0., .95, p.y));
  c = mix(c, vec3(1., .82, .72), smoothstep(.48, .7, fbm(p * vec2(1.4, 4.) + 2.)) * .7);
  float peak = .62 - .62 * abs(p.x + .32) + .09 * (fbm(vec2(p.x * 6., 1.)) - .5), peak2 = .42 - .5 * abs(p.x - .62) + .08 * (fbm(vec2(p.x * 7., 5.)) - .5);
  float rock = fbm(vec2(p.x * 7. + p.y * 5., p.y * 5.));
  if (p.y < peak2) c = mix(vec3(.25, .27, .42), vec3(.42, .38, .48), rock);
  if (p.y < peak) c = mix(mix(vec3(.18, .19, .32), vec3(.45, .34, .36), smoothstep(-.1, .1, p.x + .32 + .2 * (rock - .5))), vec3(.95, .85, .82), smoothstep(.3, .36, p.y + .16 * (rock - .5)));
  float x = p.x * 9., tall = .07 + .11 * hash(vec2(floor(x), 1.));
  if (p.y < max(.045, tall * (1. - abs(fract(x) - .5) * 1.7))) c = vec3(.03, .075, .06);
  vec2 q = p - vec2(.72, .03);
  if (box(q, vec2(.095, .05), 0.) < 0.) c = vec3(.5, .13, .07);
  if (max(abs(q.x) * .55 + q.y - .115, .045 - q.y) < 0.) c = vec3(.1, .05, .05);
  if (box(q - vec2(.03, .0), vec2(.018, .02), 0.) < 0.) c = vec3(2.2, 1.4, .5);
  return c;
}
vec3 picture(vec2 p) {
  float line = .0;
  if (p.y > line) return shore(p - vec2(0., line));
  float down = line - p.y, deep = 1. / (down + .06);
  vec2 wave = vec2(noise(vec2(p.x * deep * 2.4, deep * 9. + time * 1.3)) - .5, noise(vec2(p.x * deep * 3. + 9., deep * 13. - time * 1.6)) - .5);
  vec3 plain_ = mix(vec3(.05, .16, .24), vec3(.1, .26, .36), smoothstep(.6, 0., down)) * (1. + wave.y * .5);
  vec3 copy = shore(vec2(p.x + wave.x * .07 * (.2 + down), down * .95 + wave.y * .16 * (.1 + down)));
  return mix(plain_, copy * vec3(.78, .86, .92), on * mix(.95, .62, down));
}
`,
  },
});
