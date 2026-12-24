import { defineWord } from '../../dictionary/word';
import { closeUp } from '../../pictures/close-up';

export default defineWord({
  name: 'Barnacles',
  summary: 'Crusty little volcanoes on a hull',
  meaning:
    'Small sea animals that glue themselves to boats, rocks and whales. Each grows a hard, chalky cone with a hole on top, and they crowd together in rough clusters below the waterline.',
  ask: 'Add barnacles: crusty clusters of small, chalky cones, each with ribbed sides and a dark hole on top, mixed sizes, crowded together below the waterline and thinning out above it. Do not space them evenly.',
  right: ['Little cones, each with a dark hole', 'Crowded clusters with bare gaps'],
  wrong: ['Smooth round bumps with no holes', 'Winding ridges (that is coral)', 'Even spacing like studs'],
  searches:
    'boat ship hull pirate shipwreck sunken whale rock sea ocean dock harbor crusty shells underwater davy jones',
  confusedWith: ['coral', 'moss', 'rust', 'displacement'],
  order: 242,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: closeUp(/* glsl */ `
float line(vec2 p) { return p.y - .42 + .03 * sin(p.x * 2.); }
// Height of the tallest cone here (holes cut through), how far from its middle, and which one.
vec3 cones(vec2 p) {
  vec3 best = vec3(0., 9., 0.);
  for (int s = 0; s < 2; s++) {
    float size = s == 0 ? .2 : .105;
    vec2 u = p / size + float(s) * 13., cell = floor(u);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 id = cell + vec2(i, j), at = id + .5 + .6 * (vec2(hash(id), hash(id + 7.)) - .5);
      vec2 where_ = (at - float(s) * 13.) * size;
      float crowd = noise(where_ * 2.6 + 5.) + .38 * smoothstep(.1, -.7, line(where_)) - 1.2 * smoothstep(-.12, .0, line(where_));
      if (crowd < .52 + .25 * hash(id + 3.)) continue;
      vec2 q = u - at;
      float a = atan(q.y, q.x), wide = (.42 + .22 * hash(id + 11.)) * (1. + .07 * sin(a * 9. + hash(id) * 6.));
      float r = length(q) / wide;
      if (r > 1.) continue;
      float h = min((1. - r) * 1.5, 1.) * (.85 + .15 * cos(a * 11.));
      if (r < .34) h = mix(.25, 1., smoothstep(.24, .34, r));
      h *= size * .5;
      if (h > best.x || r < .34) best = vec3(h + .004, r, hash(id + 5.));
    }
  }
  return best;
}
float height(vec2 p) {
  float planks = .014 * smoothstep(.0, .025, abs(fract(p.y * 2.7 + .1) - .5) * -1. / 2.7 + .185);
  return planks + .003 * noise(p * vec2(9., 50.)) + on * cones(p).x;
}
Look look(vec2 p, float h, inout vec3 n) {
  float l = line(p);
  vec3 c = l > .07 ? vec3(.025, .11, .2) : l > 0. ? vec3(.8, .78, .7) : vec3(.5, .07, .045);
  c *= .8 + .35 * noise(p * vec2(4., 30.));
  if (on < .5) return Look(c, 0., .5);
  vec3 k = cones(p);
  if (k.x < .001) return Look(c, 0., .5);
  vec3 chalk = mix(vec3(.74, .72, .64), vec3(.58, .6, .54), k.z) * (.8 + .4 * noise(p * 70.));
  return Look(k.y < .27 ? vec3(.05, .035, .03) : chalk, 0., .9);
}
`),
  },
});
