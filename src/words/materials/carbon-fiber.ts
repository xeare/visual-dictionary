import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Carbon fiber',
  summary: 'Black twill weave under gloss',
  meaning:
    'Thin black carbon threads woven in a diagonal pattern and sealed under clear, glossy resin. Neighboring bundles catch the light differently, so it shimmers in a small checkered twill. Used on race cars, bikes and drones.',
  ask: 'Use carbon fiber: near-black woven bundles in a diagonal twill, each about 2 mm wide, alternating dark grey and black as the light moves, sealed under a perfectly smooth, clear, glossy coat.',
  right: ['Small diagonal steps of grey and black', 'One smooth, glossy layer on top'],
  wrong: [
    'Plain glossy black',
    'Rough cloth with raised threads (that is fabric weave)',
    'Cartoon checkerboard squares',
  ],
  searches:
    'race car supercar bike sports black checkered woven twill hood spoiler drone lightweight composite kevlar steering wheel',
  confusedWith: ['fabric-weave', 'clear-coat', 'denim', 'metal-flakes'],
  order: 51,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.72, .2, .14);
vec3 local(vec3 p) { p -= vec3(0., .84, 0.); p.yz *= turn(-1.2); return p; }
float grip(vec3 q) { return length(vec2(length(q.xz) - .68, q.y)) - .125; }
float middle(vec3 q) { return cylinder(q - vec3(0., -.06, 0.), .2, .05) - .02; }
float shape(vec3 p) {
  vec3 q = local(p);
  float spokes = min(box(q - vec3(0., -.06, 0.), vec3(.66, .02, .09), .015), box(q - vec3(0., -.06, .33), vec3(.07, .02, .33), .015));
  return min(min(grip(q), middle(q)), spokes) * .9;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  if (middle(q) < .004) return Material(vec3(.75, .55, .05), 0., .3, vec3(0.), .5, 1.);
  if (grip(q) > .004) return Material(vec3(.5, .52, .55), 1., .25, vec3(0.), 0., 1.);
  float a = atan(q.z, q.x), b = atan(q.y, length(q.xz) - .68);
  vec2 u = vec2(a * 46. / PI, b * 9. / PI), f = fract(u) - .5;
  float up = step(mod(floor(u.x) + floor(u.y), 4.), 1.5);
  vec3 along = normalize(vec3(-q.z, 0., q.x));
  along.yz *= turn(1.2);
  float shimmer = mix(.012, .13, up) * (1. - 1.6 * (up > .5 ? f.y * f.y : f.x * f.x)) * (.85 + .3 * noise(vec2(up > .5 ? u.y : u.x, 2.) * 14.));
  float lit = .5 + 1.4 * pow(max(dot(n, normalize(vec3(-.3, .75, .7))), 0.), 2.);
  return Material(mix(vec3(.012), vec3(shimmer) * lit, on), 0., .4, vec3(0.), 1., .5);
}
`),
  },
});
