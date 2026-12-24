import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Accent color',
  summary: 'One bright color marks what matters',
  meaning:
    'Most of the picture stays quiet, and one bright color appears only on what matters: the way forward, an exit, the enemy. The eye goes straight there.',
  ask: 'Use one accent color: keep the scene quiet and put a single bright color, about 10% of the picture, only on what matters. Do not use it for decoration.',
  right: ['Your eye lands on the bright color first', 'The color always means the same thing'],
  wrong: ['The bright color used on random decoration', 'Many bright colors fighting for attention'],
  searches:
    "pop of color red highlight where do i go guide player yellow paint mirror's edge one color stands out splash climbable ledge",
  confusedWith: [
    'complementary-colors',
    'limited-palette',
    'value-contrast',
    'desaturation',
    'pattern-break',
    'climbable-ledge-markings',
    'rarity-colors',
  ],
  order: 36,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
// A color as it looks on screen, turned into light
vec3 rgb(int h) { return pow(vec3((h >> 16) & 255, (h >> 8) & 255, h & 255) / 255., vec3(2.2)); }
// White rooftops, and the parts of them that show the way
float roofs(vec3 p) {
  float d = box(p - vec3(0., -3.1, 4.1), vec3(3.4, 3., 1.7), .02);
  d = min(d, box(p - vec3(0., .02, 2.5), vec3(3.4, .16, .1), .02));
  d = min(d, box(p - vec3(.1, -3.1, -2.3), vec3(1.75, 3., 1.9), .02));
  d = min(d, box(p - vec3(.45, .55, -3.9), vec3(1.4, 1.5, 1.), .02));
  d = min(d, box(p - vec3(-1.05, .25, -2.9), vec3(.42, .35, .42), .02));
  d = min(d, box(p - vec3(3.6, -1.6, -3.4), vec3(1.2, 3.1, 1.6), .02));
  d = min(d, box(p - vec3(-3.7, -2., -4.4), vec3(1.4, 4.3, 1.7), .02));
  d = min(d, box(p - vec3(-1.4, 0., -8.5), vec3(1.4, 4.6, 1.), .02));
  return min(d, box(p - vec3(3.6, 0., -10.), vec3(1.7, 5.4, 1.), .02));
}
float route(vec3 p) {
  float d = box(p - vec3(-.55, .1, 1.), vec3(.36, .045, 1.75), .01);
  d = min(d, box(p - vec3(.05, .5, -2.92), vec3(.32, .6, .06), .01));
  vec3 q = p - vec3(1.05, 1., -2.8);
  d = min(d, box(vec3(abs(q.x) - .24, q.yz), vec3(.05, 1.12, .05), .01));
  q.y -= .25 * clamp(floor(q.y / .25 + .5), -4., 4.);
  return min(d, box(q, vec3(.24, .04, .04), .01));
}
float map(vec3 p) { return min(roofs(p), route(p)); }
vec3 sky(vec3 way) { return mix(rgb(0x9fc4de), rgb(0x3f7fb8), smoothstep(-.02, .35, way.y)); }
vec3 picture(vec2 p) {
  vec3 from = vec3(-.9, 2.15, 6.4), way = ray(p, from, vec3(-.02, .42, 0.), 2.75), light = normalize(vec3(-.5, .75, .5));
  float t = march(from, way, 40.);
  if (t < 0.) return sky(way);
  vec3 at = from + way * t, n = normalAt(at), color = rgb(0xe9eef0);
  bool marked = route(at) < roofs(at);
  if (!marked && abs(n.y) < .5 && at.z < -5.) {
    vec2 f = fract(vec2(abs(n.x) > .5 ? at.z : at.x, at.y) * vec2(2.2, 1.8));
    color *= mix(1., .82, step(.3, f.x) * step(.35, f.y));
  }
  if (marked) color = mix(rgb(0xdfe6e9), rgb(0xf5120a), on);
  float lit = max(dot(n, light), 0.) * shadow(at + n * .01, light, .05);
  vec3 c = color * (vec3(.2, .28, .4) * (.65 + .35 * n.y) * mix(.45, 1., occlusion(at, n)) + vec3(.82, .78, .7) * lit);
  return mix(c, sky(vec3(0., .05, 0.)), (1. - exp(-max(t - 6., 0.) * .055)) * (marked ? 0. : 1.));
}
`,
  },
});
