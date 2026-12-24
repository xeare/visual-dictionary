import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Ripples',
  summary: 'Rings spreading from a touch',
  meaning:
    'Circles that spread out and fade from where something touched the water, such as a raindrop, a fish or a footstep.',
  ask: 'Add ripples: when something touches the water, send out thin rings that widen, weaken and bend the reflection, crossing each other freely.',
  right: ['Rings widen and fade', 'They bend what the water reflects'],
  wrong: ['Rings that stop suddenly', 'Rings that look painted on top'],
  searches:
    'rings circles drop pond rain puddle water touch disturbance spreading concentric interaction stone skipping',
  confusedWith: [
    'ocean-waves',
    'water-reflections',
    'shockwave',
    'shoreline-waves',
    'splash',
    'rippled-sand',
  ],
  order: 20,
  picture: {
    kind: 'painted',
    still: 1.6,
    glsl: /* glsl */ `
float rings(vec2 p) {
  float h = 0.;
  for (int i = 0; i < 4; i++) {
    float f = float(i), beat = time / 3.4 + f * .27, age = fract(beat) * 3.4, n = floor(beat);
    vec2 at = i == 0 ? vec2(.1, -.05) : vec2(-1.6 + 3.2 * hash(vec2(f, n)), -1.3 + 2.4 * hash(vec2(f, n + 5.)));
    float r = length(p - at), front = age * .8;
    h += sin((r - front) * 21.) * exp(-pow((r - front + .22) * 3.6, 2.)) * exp(-age * .75) * (i == 0 ? 1.25 : .45);
  }
  return h;
}
vec3 above(vec2 q) {
  // Sky and leaning reeds, seen in the water
  vec3 c = mix(vec3(.95, .62, .48), vec3(.22, .3, .52), smoothstep(-1.2, 1., q.y));
  c = mix(c, vec3(1., .85, .72), smoothstep(.5, .7, fbm(q * vec2(.9, 2.) + 3.)) * .6);
  c = mix(c, vec3(1.8, 1.4, .9), smoothstep(.2, .19, length(q - vec2(.75, .35))));
  for (int i = 0; i < 5; i++) { float f = float(i), x = -1.75 + f * .13 + .35 * (hash(vec2(f, 1.)) - .5) * (q.y + 1.5); float top = 1.25 - 1.2 * hash(vec2(f, 3.)); c = mix(c, vec3(.05, .09, .07), smoothstep(.022, .008, abs(q.x - x)) * step(-top, q.y)); }
  return c;
}
vec3 picture(vec2 p) {
  vec2 q = vec2(p.x * (1.25 - .3 * p.y), p.y * 1.35), e = vec2(.012, 0.);
  vec2 slope = vec2(rings(q + e) - rings(q - e), rings(q + e.yx) - rings(q - e.yx)) / .024 * on;
  vec3 c = above(q + slope * .009) * vec3(.62, .72, .78);
  c += (slope.y * .7 - slope.x * .5) * .05 * vec3(1., .9, .85);
  // Lily pads
  for (int i = 0; i < 3; i++) {
    vec2 at = i == 0 ? vec2(1.02, -.72) : i == 1 ? vec2(1.4, -.35) : vec2(-1.25, .75), s = q - at;
    float r = length(s), a = atan(s.y, s.x), pad = r - (i == 0 ? .3 : .19) + .5 * smoothstep(.28, .0, abs(a - 2.2)) * r;
    c = mix(c, c * .55, smoothstep(.05, -.02, length(s - vec2(.03, -.04)) - (i == 0 ? .3 : .19)));
    c = mix(c, vec3(.13, .34, .1) * (.8 + .35 * abs(sin(a * 9.)) * r * 2.), smoothstep(.01, -.01, pad));
  }
  return c;
}
`,
  },
});
