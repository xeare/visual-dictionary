import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Wax drips',
  summary: 'Melted wax frozen as it ran',
  meaning:
    'Melted wax that ran down and hardened on the way. Runs of different lengths hang from the top, each ending in a thick rounded drop, with older runs buried under newer ones. Seen on candles and sealed bottles.',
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
float bottle(vec3 p) {
  float y = p.y, r = mix(.52, .175, smoothstep(.72, 1.18, y));
  return max((length(p.xz) - r) * .72, max(y - 1.72, -y));
}
vec2 run(float a) {
  float u = a / (2. * PI) * 11.;
  float id = floor(u), f = fract(u) - .5, len = hash(vec2(mod(id, 11.), 4.));
  float x = f * 2.;
  return vec2(.1 + (.12 + .66 * len) * smoothstep(1., .45, abs(x)), len);
}
float wax(vec3 p) {
  float a = atan(p.x, p.z), low = 1.24;
  if (on > .5) low = 1.42 - run(a).x;
  float thick = .014;
  if (on > .5) thick += .02 * exp(-pow((p.y - low - .06) * 11., 2.)) + .006 * cos(fract(a / (2. * PI) * 11.) * 2. * PI + PI);
  float d = max((bottle(vec3(p.x, min(p.y, 1.7), p.z)) - thick), (low - p.y) * .3);
  d = max(d, p.y - 1.79);
  return on > .5 ? d - .002 : d;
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
