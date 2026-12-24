import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Panel lines',
  summary: 'Thin grooves split it into plates',
  meaning:
    'Fine dark grooves show where separate plates of a machine meet. They make one smooth shape look built from real parts, and lead the eye around it.',
  ask: 'Add panel lines: thin, dark, evenly wide grooves that divide the surface into large believable plates, following its shape and meeting at corners. Keep some areas free of them.',
  right: ['Lines follow the shape and meet neatly', 'Large and small plates mixed together'],
  wrong: [
    'Random lines that end nowhere',
    'Lines so thick they look like stripes',
    'Raised blocks all over it (those are greebles)',
  ],
  searches:
    'gundam mecha robot armor plates seams grooves car door gap shut lines spaceship hull smooth plastic toy hard surface model kit',
  confusedWith: ['greebles', 'bevel', 'engraving', 'modular-pieces', 'chitin', 'circuit-board', 'trim-sheet'],
  order: 64,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
const vec3 backdrop = vec3(.1, .3, .52);
vec3 posed(vec3 p) { p.xz *= turn(-.5); return p; }
float shape(vec3 p) {
  vec3 q = posed(p), s = vec3(abs(q.x), q.yz);
  float d = box(q - vec3(0., .95, 0.), vec3(.62, .56, .56), .3);
  d = blend(d, box(q - vec3(0., .42, .1), vec3(.4, .26, .42), .14), .1);
  d = max(d, -box(q - vec3(0., 1.0, .62), vec3(.5, .13, .16), .06));
  d = min(d, box(q - vec3(0., 1.0, .36), vec3(.5, .15, .1), .05));
  d = min(d, box(s - vec3(.66, .92, -.02), vec3(.08, .2, .2), .06));
  d = min(d, capsule(s, vec3(.7, 1.05, -.05), vec3(.78, 1.62, -.16), .028));
  return min(d, cylinder(q - vec3(0., .12, 0.), .34, .12) - .01);
}
float line(float d) { return smoothstep(.016, .007, abs(d)); }
float lines(vec3 q) {
  float x = abs(q.x), l = 0.;
  if (q.y > 1.17) l = max(line(x - .2), line(q.z - .12) * step(.2, x));
  if (q.y > 1.17 && q.z > .1) l = max(l, line(q.y - 1.3 - (x - .2) * .3) * step(.2, x));
  if (q.y < 1.2) l = max(l, max(line(q.y - .78) , line(q.y - 1.2)));
  if (q.y < .78) l = max(l, max(line(x - .24 - (q.y - .5) * .35) * step(.1, q.z), line(q.y - .5) * step(x, .24 + (q.y - .5) * .35)));
  if (q.z < .3 && q.y < 1.2) l = max(l, line(q.z + .16 + (q.y - 1.) * .4));
  if (x > .59) l = max(l, line(q.y - 1.0) * step(q.z, .2));
  return l;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = posed(p);
  bool visor = box(q - vec3(0., 1.0, .36), vec3(.505, .155, .105), .05) < .004;
  bool ear = abs(q.x) > .625;
  vec3 c = ear || q.y < .24 ? vec3(.75, .12, .06) : vec3(.72, .73, .74);
  if (visor && !ear) return Material(vec3(.02), 0., .15, vec3(.05, 1.3, 1.1) * smoothstep(.07, .05, abs(abs(q.x) - .22)) * smoothstep(.07, .04, abs(q.y - 1.)), 0., 1.);
  if (on > .5 && !ear && q.y > .24) c *= 1. - .93 * lines(q);
  return Material(c, 0., .42, vec3(0.), .25, 1.);
}
`),
  },
});
