import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Perforated metal',
  summary: 'Sheet punched with rows of holes',
  meaning:
    'A metal sheet punched with an even pattern of small holes. You can see through it, light passes in dots, and it casts a dotted shadow. Seen on speaker grilles, stools, screens and vents.',
  ask: 'Use perforated metal: a thin sheet punched with small round holes in evenly spaced, staggered rows, with a solid border. Make the holes really open, so you see through and the shadow is dotted.',
  right: ['You can see things through the holes', 'Rows are staggered and evenly spaced'],
  wrong: ['Dark dots painted on a solid sheet', 'Raised bumps instead of holes (that is diamond plate)'],
  searches:
    'holes speaker grille mesh vent sheet punched dots pegboard see through pattern screen grate microphone pencil cup industrial',
  confusedWith: [
    'diamond-plate',
    'corrugated-metal',
    'halftone',
    'filigree',
    'chainmail',
    'lace',
    'honeycomb',
  ],
  order: 148,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.36, .52, .6);
float cup(vec3 p) {
  const float wide = .62;
  float r = length(p.xz), d = max(abs(r - wide) - .018, abs(p.y - .56) - .55);
  float u = atan(p.x, p.z) / (2. * PI) * 26., v = p.y / .13;
  u += .5 * mod(floor(v), 2.);
  vec2 f = (fract(vec2(u, v)) - .5) * vec2(2. * PI * wide / 26., .13);
  float hole = max(length(f) - .046, abs(p.y - .585) - .455);
  if (on > .5) d = max(d, -hole);
  d = min(d, ring(p - vec3(0., 1.11, 0.), wide, .03));
  return min(d, cylinder(p - vec3(0., .03, 0.), wide, .03));
}
float pencil(vec3 p, vec3 a, vec3 b) { return capsule(p, a, b, .065); }
float shape(vec3 p) {
  float d = min(cup(p), pencil(p, vec3(.15, .12, .1), vec3(-.42, 1.62, .0)));
  d = min(d, pencil(p, vec3(-.2, .12, -.1), vec3(.3, 1.72, .1)));
  return min(d, pencil(p, vec3(.0, .12, .2), vec3(.62, 1.45, -.1))) * .85;
}
Material material(vec3 p, inout vec3 n) {
  float a = pencil(p, vec3(.15, .12, .1), vec3(-.42, 1.62, .0)), b = pencil(p, vec3(-.2, .12, -.1), vec3(.3, 1.72, .1));
  if (cup(p) < min(min(a, b), pencil(p, vec3(.0, .12, .2), vec3(.62, 1.45, -.1)))) return Material(vec3(.85, .4, .02), .1, .35, vec3(0.), 0., 1.);
  vec3 c = a < .005 ? vec3(.7, .05, .06) : b < .005 ? vec3(.9, .88, .8) : vec3(.05, .35, .2);
  return Material(c, 0., .4, vec3(0.), 0., 1.);
}
`),
  },
});
