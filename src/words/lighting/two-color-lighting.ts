import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Two-color lighting',
  summary: 'One color each side',
  meaning:
    'One strongly colored lamp shines from one side and a different color from the other, such as pink and blue. On film sets, colored plastic sheets called gels do this.',
  ask: 'Use two-color lighting: a saturated magenta lamp from the left and a cyan one from the right, dark in between. Do not tint the whole picture with one color.',
  right: ['Each side clearly has its own color', 'Both colors visible on the same object'],
  wrong: ['One tint over everything (that is color grading)', 'Both lamps on both sides, mixing to white'],
  searches:
    'colored gels gel lighting neon cyberpunk pink and blue magenta cyan red blue synthwave nightclub music video vaporwave teal orange lights',
  confusedWith: ['split-lighting', 'color-grading', 'color-temperature', 'rim-light'],
  order: 208,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float head(vec3 p) {
  float d = box(p - vec3(0., 1.12, 0.), vec3(.56, .46, .46), .16);
  vec3 s = vec3(abs(p.x), p.yz);
  d = max(d, -box(p - vec3(0., 1.16, .46), vec3(.42, .2, .07), .06));
  d = min(d, length(s - vec3(.2, 1.17, .36)) - .115);
  vec3 q = (s - vec3(.6, 1.12, 0.)).yxz;
  d = min(d, cylinder(q, .2, .06) - .03);
  d = min(d, capsule(p, vec3(0., 1.55, 0.), vec3(0., 1.86, 0.), .03));
  return min(d, length(p - vec3(0., 1.93, 0.)) - .09);
}
float map(vec3 p) {
  float d = min(head(p), cylinder(p - vec3(0., .58, 0.), .2, .16));
  d = min(d, abs(p.y - .6) < .2 ? ring(p - vec3(0., .58, 0.), .2, .04) : 9.);
  return min(d, box(p - vec3(0., .12, 0.), vec3(.86, .34, .4), .24));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(.7, 1.35, 5.4), way = ray(p, from, vec3(0., 1.04, 0.), 4.7);
  float t = march(from, way, 12.);
  vec3 pink = mix(vec3(1.), vec3(2.2, .06, .95), on), blue = mix(vec3(1.), vec3(.02, 1.1, 2.), on);
  if (t < 0.) return vec3(.012, .01, .018) + .1 * pink * exp(-3. * length(p - vec2(-1.2, .1))) + .1 * blue * exp(-3. * length(p - vec2(1.2, .1)));
  vec3 at = from + way * t, n = normalAt(at), color = vec3(.78);
  if (length(vec3(abs(at.x), at.yz) - vec3(.2, 1.17, .36)) < .12) color = vec3(.12);
  vec3 left = normalize(vec3(-1., .3, .1)), right = normalize(vec3(1., .3, .05));
  vec3 c = shine(n, way, left, color, 0., .32) * pink * shadow(at + n * .012, left, .08);
  c += shine(n, way, right, color, 0., .32) * blue * shadow(at + n * .012, right, .08);
  return c + color * .012 * occlusion(at, n);
}
`,
  },
});
