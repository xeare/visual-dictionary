import { defineWord } from '../../dictionary/word';
import { cells } from '../../pictures/cells';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Concrete',
  summary: 'Grey, blotchy, with small air holes',
  meaning:
    'Poured cement and gravel. It is grey and blotchy, dotted with tiny holes left by air bubbles, and shows faint lines and round plugs where the molds that shaped it were joined.',
  ask: 'Make it concrete: matte grey with soft lighter and darker blotches, scattered tiny air holes, faint straight mold lines and a few round tie holes. Slightly chipped edges. Do not leave it one even grey.',
  right: ['Tiny holes scattered unevenly', 'Faint straight lines from the molds'],
  wrong: [
    'One flat grey',
    'Colorful stone chips (that is terrazzo)',
    'Dark damp streaks everywhere (those are water stains)',
  ],
  searches:
    'cement brutalist grey wall bunker parking garage sidewalk stairs building pavement plain gray city industrial slab',
  confusedWith: ['terrazzo', 'brickwork', 'water-stains', 'cast-iron', 'foam-rubber'],
  order: 163,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${cells}
vec3 backdrop = vec3(.82, .5, .2);
vec3 local(vec3 p) { p.xz *= turn(.55); return p; }
float shape(vec3 p) {
  vec3 q = local(p);
  float d = box(q - vec3(0., .25, 0.), vec3(.92, .25, .75), .012);
  d = min(d, box(q - vec3(.0, .75, -.25), vec3(.92, .26, .5), .012));
  d = min(d, box(q - vec3(.0, 1.25, -.5), vec3(.92, .25, .25), .012));
  if (on > .5) {
    if (d < .05) d += .03 * smoothstep(.6, .85, fbm(q * 9.));
    vec3 s = vec3(abs(q.x) - .92, q.y - .75, q.z + .3);
    d = max(d, -cylinder(s.yxz, .05, .05));
    d = max(d, -cylinder(vec3(s.y + .5, s.x, s.z - .55), .05, .05));
  }
  return d * .9;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  Cell c = cells(q * 15.);
  float pit = smoothstep(.26, .16, length(c.toward) + .22 * hash(c.id)) * step(.45, hash(c.id + 2.));
  float seam = smoothstep(.009, .003, min(abs(q.x - .1), abs(abs(q.z + .02) - .24) + step(.5, n.y)));
  float tone = .27 + .3 * (fbm(q * 2.6) - .45) + .16 * (fbm(q * 9.) - .45) + .1 * (noise(q * 70.) - .5);
  vec3 grey = vec3(1., .98, .94) * tone * (1. - .75 * pit) * (1. - .45 * seam);
  return Material(mix(vec3(.27, .265, .255), grey, on), 0., .9, vec3(0.), 0., 1.);
}
`),
  },
});
