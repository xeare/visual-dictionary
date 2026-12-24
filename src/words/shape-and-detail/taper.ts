import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Taper',
  summary: 'Gets narrower toward one end',
  meaning:
    'A shape slowly gets thinner from one end to the other, like a tree trunk, a tower or a leg. It looks stable and natural, where a straight tube looks stiff.',
  ask: 'Taper it: make the shape clearly narrower toward the top, about half its width at the base, in one smooth line, and keep it upright.',
  right: ['Clearly wider at the base', 'One smooth line from bottom to top'],
  wrong: [
    'The same width all the way up',
    'Sudden steps in width',
    'So thin at one end that it looks breakable',
  ],
  searches:
    'thinner at the top narrow cone tower legs look like tubes stiff pipes cylinder limbs trunk lighthouse wider base stylized',
  confusedWith: ['wonky-shapes', 'exaggerated-proportions', 'shape-language'],
  order: 90,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
const vec3 backdrop = vec3(.08, .36, .6);
float wide(float y) { return on > .5 ? mix(.52, .26, clamp(y / 1.2, 0., 1.)) : .34; }
float shape(vec3 p) {
  float top = wide(1.2), r = wide(p.y);
  float d = max(length(p.xz) - r, abs(p.y - .6) - .6);
  d = min(d, cylinder(p - vec3(0., 1.22, 0.), top + .1, .035));
  d = min(d, cylinder(p - vec3(0., 1.36, 0.), top * .68, .13));
  d = min(d, cone(p - vec3(0., 1.48, 0.), top + .03, .24));
  d = min(d, length(p - vec3(0., 1.74, 0.)) - .03);
  // Rocks at its foot
  for (int i = 0; i < 6; i++) {
    float f = float(i), way = f * 1.05 + .3;
    d = min(d, length((p - vec3(cos(way) * .66, .02, sin(way) * .66)) * vec3(1., 1.4, 1.)) - .13 - .05 * hash(vec2(f, 3.)));
  }
  return d * .85;
}
Material material(vec3 p, inout vec3 n) {
  float r = length(p.xz);
  if (r > wide(p.y) + .02 && p.y < .3) return Material(vec3(.2, .21, .24), 0., .9, vec3(0.), 0., .3);
  vec3 c = mod(floor(p.y / .24), 2.) < .5 ? vec3(.72, .05, .04) : vec3(.86, .85, .8);
  if (p.y > 1.185) c = vec3(.09, .1, .13);
  if (p.y > 1.265 && p.y < 1.475) return Material(vec3(.9, .7, .25), 0., .3, vec3(1.1, .72, .2), 0., 1.);
  if (p.y > 1.475) c = vec3(.72, .05, .04);
  if (abs(p.x) < .07 && p.z > 0. && p.y < .22) c = vec3(.1, .12, .2);
  if (abs(p.x) < .045 && p.z > 0. && abs(p.y - .82) < .06) c = vec3(.05, .08, .12);
  return Material(c, 0., .55, vec3(0.), 0., .7);
}
`),
  },
});
