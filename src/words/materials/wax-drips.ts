import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Wax drips',
  summary: 'Melted wax frozen as it ran',
  meaning:
    'Melted wax that ran down and hardened on the way. Runs of different lengths hang from the top, each ending in a thick rounded drop. Seen on candles and sealed bottles.',
  ask: 'Add wax drips: thick, smooth runs of different lengths flowing down from the top edge, each ending in a fatter drop, merging where they touch, with a satin shine. Do not make the edge straight.',
  right: ['Runs of different lengths with fat ends', 'Runs merge smoothly at the top'],
  wrong: [
    'A straight, even edge',
    'Thin watery streaks (those are water stains)',
    'Wet, clear goo (that is slime)',
  ],
  searches:
    'candle melted dripping seal bottle letter whiskey ritual gothic altar cheese icing frosting paint honey runny',
  confusedWith: ['subsurface-scattering', 'slime', 'water-stains', 'lava-flow'],
  order: 91,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.8, .7, .52);
float wide(float y) { return mix(.52, .175, smoothstep(.72, 1.18, y)); }
float bottle(vec3 p) { return max((length(p.xz) - wide(p.y)) * .72, max(p.y - 1.72, -p.y)); }
float wax(vec3 p) {
  // How far off the glass, whatever its slope.
  float slope = (wide(p.y + .01) - wide(p.y - .01)) / .02, r = length(p.xz);
  float off = (r - wide(p.y)) / sqrt(1. + slope * slope);
  float top = p.y - 1.72, cap = max(max(off - .045, top - .05), (on > .5 ? 1.42 : 1.24) - p.y);
  if (on < .5) return cap;
  float u = atan(p.x, p.z) / (2. * PI) * 9., d = cap;
  for (int i = -1; i <= 1; i++) {
    float id = floor(u) + float(i), seed = mod(id, 9.), low = 1.24 - .56 * hash(vec2(seed, 4.));
    vec3 q = vec3((u - id - .5 - .3 * (hash(vec2(seed, 9.)) - .5)) / 9. * 2. * PI * r, p.y, off);
    d = blend(d, capsule(q, vec3(0., 1.5, 0.), vec3(0., low, 0.), .042), .05);
    d = blend(d, length(q - vec3(0., low, .012)) - .066, .05);
  }
  return d;
}
float shape(vec3 p) { return min(bottle(p), wax(p)) * .7; }
Material material(vec3 p, inout vec3 n) {
  if (wax(p) < bottle(p)) return Material(vec3(.58, .02, .025), 0., .3, vec3(.12, .0, .0) * (1. - max(n.z, 0.)), 0., 1.);
  float label = max(abs(p.y - .4) - .2, abs(atan(p.x, p.z)) - .95);
  if (label < 0.) return Material(mix(vec3(.85, .78, .6), vec3(.4, .28, .12), step(-.03, label) * step(label, -.018)), 0., .8, vec3(0.), 0., 1.);
  return Material(vec3(.015, .06, .025), 0., .05, vec3(0.), 0., 1.4);
}
`),
  },
});
