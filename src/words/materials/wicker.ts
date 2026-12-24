import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Wicker',
  summary: 'Bendy sticks woven into a basket',
  meaning:
    'Thin, flexible branches or cane woven in and out of upright stakes. The strips bulge outward where they pass over a stake and tuck in behind the next. Used for baskets, chairs and beehives.',
  ask: 'Make it wicker: rounded cane strips woven in front of and behind upright stakes, alternating every row, with dark gaps, color changes from strip to strip, and a braided rim. Give it real bulges.',
  right: ['Strips pass in front, then behind', 'Each row is shifted from the last'],
  wrong: ['Soft thin threads (that is fabric weave)', 'Brown lines painted on a smooth pot'],
  searches:
    'basket rattan cane woven picnic furniture chair straw hamper farm easter willow beach braided market',
  confusedWith: ['fabric-weave', 'wood-grain', 'knitted-look', 'tiling'],
  order: 74,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.42, .6, .3);
float side(float y) { return .62 + .17 * smoothstep(-.2, .8, y); }
vec2 cane(vec3 p) {
  float u = atan(p.x, p.z) / PI * 13., v = p.y / .088, row = floor(v), f = fract(v) * 2. - 1.;
  float over = cos(PI * (u + row));
  return vec2(sqrt(max(1. - f * f, 0.)) * (.052 + .03 * over), over);
}
float rim(vec3 p) {
  float a = atan(p.x, p.z) * 26.;
  vec2 q = vec2(length(p.xz) - .79, p.y - .82);
  return min(length(q - .036 * vec2(cos(a), sin(a))), length(q + .036 * vec2(cos(a), sin(a)))) - .05;
}
float handle(vec3 p) {
  vec3 q = p - vec3(0., .8, 0.);
  float l = length(q.xy * vec2(1., .82)), a = atan(q.y, q.x) * 13.;
  vec2 s = vec2(l - .78, q.z);
  float d = min(length(s - .03 * vec2(cos(a), sin(a))), length(s + .03 * vec2(cos(a), sin(a)))) - .04;
  return max(d, -q.y);
}
float eggs(vec3 p) {
  p.y -= .72;
  float d = length((p - vec3(-.3, .06, .2)) * vec3(1., .85, 1.)) - .24;
  d = min(d, length((p - vec3(.22, .07, .3)) * vec3(.85, 1., 1.)) - .24);
  return min(d, length((p - vec3(.05, .1, -.2)) * vec3(1., .85, 1.)) - .27);
}
float basket(vec3 p) {
  float r = length(p.xz), wall = r - side(p.y) - (r > side(p.y) - .02 ? on * cane(p).x : 0.);
  return max(max(wall, abs(p.y - .42) - .4), -max(r - side(p.y) + .06, .1 - p.y));
}
float shape(vec3 p) { return min(min(basket(p) * .55, eggs(p)), min(rim(p), handle(p)) * .7); }
Material material(vec3 p, inout vec3 n) {
  if (eggs(p) < .004) return Material(p.x < -.08 ? vec3(.75, .9, .92) : vec3(.95, .83, .68), 0., .5, vec3(0.), 0., 1.);
  vec3 straw = vec3(.62, .36, .13);
  if (min(rim(p), handle(p)) < .006) return Material(straw * .8, 0., .5, vec3(0.), 0., 1.);
  vec2 c = cane(p);
  float row = floor(p.y / .088);
  vec3 strip = mix(vec3(.45, .22, .07), vec3(.78, .5, .2), hash(vec2(row, 3.))) * (.8 + .4 * noise(vec2(atan(p.x, p.z) * 5., p.y * 120.)));
  strip *= smoothstep(-.005, .05, c.x);
  return Material(mix(straw, strip, on), 0., .5, vec3(0.), 0., 1.);
}
`),
  },
});
