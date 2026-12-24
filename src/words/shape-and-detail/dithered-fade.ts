import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Dithered fade',
  summary: 'Vanishes through a dot pattern',
  meaning:
    'Instead of popping in or out, an object disappears dot by dot through a fine grid pattern. It looks see-through but is cheap to draw.',
  ask: 'Fade it with a dither pattern: drop more and more pixels in a fine regular grid until it is gone, instead of switching it off at once.',
  right: ['A fine, even dot pattern halfway through', 'No sudden pop'],
  wrong: ['Appearing or disappearing in one frame', 'Dots big enough to notice at normal distance'],
  searches:
    'screen door transparency fade out disappear popping pop in trees camera close see through dots stipple crossfade',
  confusedWith: [
    'level-of-detail',
    'dissolve',
    'dithering',
    'cutaway',
    'camera-collision',
    'pop-in',
    'secret-area',
  ],
  order: 40,
  picture: {
    kind: 'painted',
    still: 1.5,
    frames: [0.3, 1.0, 1.5, 2.0, 2.8],
    glsl: /* glsl */ `
float tree(vec3 p) {
  float d = capsule(p, vec3(0.), vec3(0., .6, 0.), .1);
  for (int i = 0; i < 3; i++) { float f = float(i); d = min(d, cone(p - vec3(0., .38 + f * .45, 0.), .68 - f * .15, .8)); }
  return d * .85;
}
float map(vec3 p) { return tree(p); }
vec3 picture(vec2 p) {
  float t = mod(time, 4.), gone = mix(step(1.75, t), smoothstep(.4, 2.6, t), on) * step(t, 3.4);
  vec3 from = vec3(0., 1.7, 5.4), way = ray(p, from, vec3(0., .95, 0.), 3.9), light = normalize(vec3(-.5, .8, .6));
  vec3 c = mix(vec3(.85, .62, .5), vec3(.42, .42, .68), smoothstep(-.15, .35, way.y));
  if (way.y < -.06) {
    vec3 at = from + way * (-from.y / way.y);
    c = mix(vec3(.34, .5, .16), c, smoothstep(6., 26., length(at)));
    c *= mix(mix(.5, 1., smoothstep(.2, .9, length((at.xz - vec2(.3, -.2)) * vec2(.8, 1.)))), 1., gone);
  }
  float hit = march(from, way, 9.);
  if (hit < 0.) return c;
  // A 4 by 4 grid; each cell drops out at its own moment
  ivec2 cell = ivec2(mod(floor(p * 34.), 4.));
  int order = (cell.x ^ cell.y) & 1;
  float when = (float((order << 3) | ((cell.y & 1) << 2) | (((cell.x ^ cell.y) >> 1 & 1) << 1) | (cell.y >> 1 & 1)) + .5) / 16.;
  if (gone > when) return c;
  vec3 at = from + way * hit, n = normalAt(at);
  vec3 color = at.y < .37 ? vec3(.22, .11, .05) : vec3(.03, .26, .17);
  return color * (1.25 * max(dot(n, light), 0.) * shadow(at + n * .01, light, .1) + .45 + .2 * n.y);
}
`,
  },
});
