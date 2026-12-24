import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Cutaway',
  summary: 'A wall removed to show inside',
  meaning:
    'Part of the outside is sliced away so you can see the rooms or machinery inside while the rest keeps its shape. Dollhouses and technical drawings do this.',
  ask: 'Show it as a cutaway: slice off the front walls and part of the roof with a clean cut, show the rooms inside, and give the cut edges one solid color.',
  right: ['Inside and outside are visible together', 'Cut edges are clean and one color'],
  wrong: [
    'Walls simply missing, with no visible thickness',
    'Everything see-through like glass',
    'A jagged hole that looks like damage',
  ],
  searches:
    'dollhouse cross section inside of a house see the rooms x-ray sliced open sims fallout shelter interior view cut in half technical illustration hidden wall',
  confusedWith: ['x-ray-silhouette', 'dithered-fade', 'isometric', 'inverted-normals'],
  order: 70,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
const vec3 backdrop = vec3(.12, .4, .36);
vec3 posed(vec3 p) { p.xz *= turn(.55); return p; }
float roof(vec3 q, float size) { return max(dot(vec2(abs(q.z), q.y - 1.02 - size), normalize(vec2(.62, .72))) - .34, -(q.y - 1.0 + size)); }
float outside(vec3 q) {
  float d = min(box(q - vec3(0., .52, 0.), vec3(.86, .52, .56), .01), max(roof(q, .0), abs(q.x) - .95));
  return min(d, box(q - vec3(-.5, 1.42, -.22), vec3(.1, .24, .1), .01));
}
float shape(vec3 p) {
  vec3 q = posed(p);
  float d = outside(q);
  if (on < .5) return d * .9;
  // Hollow, with a floor between two storeys and a wall between two rooms
  float rooms = min(box(q - vec3(-.42, .28, 0.), vec3(.38, .21, .5), 0.), box(q - vec3(.4, .28, 0.), vec3(.39, .21, .5), 0.));
  rooms = min(rooms, box(q - vec3(0., .78, 0.), vec3(.8, .21, .5), 0.));
  float attic = max(max(roof(q, -.09), abs(q.x) - .8), 1.05 - q.y);
  d = max(d, -min(rooms, attic));
  d = max(d, q.z - .3);
  d = max(d, -max(-(q.z - .0), 1.05 - q.y));
  // Furniture
  float f = box(q - vec3(-.5, .15, -.2), vec3(.24, .08, .16), .02);
  f = min(f, box(q - vec3(-.5, .25, -.33), vec3(.24, .12, .04), .02));
  f = min(f, box(q - vec3(.42, .24, -.1), vec3(.2, .015, .14), .005));
  f = min(f, cylinder(q - vec3(.42, .15, -.1), .03, .09));
  f = min(f, box(q - vec3(.46, .68, -.2), vec3(.28, .06, .18), .03));
  f = min(f, box(q - vec3(.72, .74, -.2), vec3(.03, .12, .18), .01));
  f = min(f, box(q - vec3(-.5, .72, -.36), vec3(.2, .15, .09), .01));
  f = min(f, length(q - vec3(-.05, .62, -.3)) - .06);
  return min(d, f) * .9;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = posed(p);
  vec3 c = vec3(.82, .72, .52);
  float skin = outside(q);
  bool cut = on > .5 && (abs(q.z - .3) < .012 && q.y < 1.06 || abs(q.z) < .012 && q.y > 1.04) && n.z * cos(.55) + n.x * sin(.55) > .5;
  if (cut) return Material(vec3(.95, .55, .06), 0., .9, vec3(.2, .11, .01), 0., .2);
  if (skin > -.012) {
    if (q.y > 1.03 && abs(q.x) < .96) c = vec3(.55, .09, .05) * (.75 + .35 * step(.18, fract(q.y * 14.)));
    if (abs(q.x + .5) < .105 && abs(q.z + .22) < .105 && q.y > 1.1) c = vec3(.35, .14, .09);
    bool front = q.z > .5;
    vec2 w = vec2(abs(q.x) - .52, abs(q.y - .54) - .26);
    if (front && abs(w.x) < .15 && abs(w.y) < .11) c = min(abs(w.x), abs(w.y)) < .012 ? vec3(.9) : vec3(.12, .25, .36);
    if (front && abs(q.x) < .12 && q.y < .4) c = vec3(.12, .3, .16);
    vec2 s = vec2(abs(q.z) - .24, abs(q.y - .54) - .26);
    if (abs(q.x) > .84 && q.y < 1. && abs(s.x) < .13 && abs(s.y) < .11) c = min(abs(s.x), abs(s.y)) < .012 ? vec3(.9) : vec3(.12, .25, .36);
  } else if (on > .5) {
    if (q.z < -.485) c = q.y > 1.05 ? vec3(.42, .27, .15) : q.y > .53 ? vec3(.75, .36, .42) : q.x < 0. ? vec3(.2, .45, .62) : vec3(.72, .62, .22);
    else if (n.y > .7) c = vec3(.42, .24, .12);
    else c = vec3(.72, .66, .56);
    if (q.z > -.47 && q.z < .29) {
      if (q.y < .4 && q.y > .08 && q.x < -.24 && q.x > -.76 && q.z < -.02) c = vec3(.7, .1, .08);
      if (q.y < .27 && q.y > .08 && abs(q.x - .42) < .21) c = vec3(.5, .26, .1);
      if (q.y > .6 && q.y < .9 && q.x > .17 && q.x < .78) c = q.x > .62 ? vec3(.85) : vec3(.1, .35, .65);
      if (q.y > .57 && q.y < .88 && q.x < -.28 && q.x > -.72) c = vec3(.36, .2, .1);
      if (length(q - vec3(-.05, .62, -.3)) < .07) c = vec3(.95, .6, .05);
    }
    return Material(c, 0., .8, c * .28, 0., .4);
  }
  return Material(c, 0., .8, vec3(0.), 0., .4);
}
`),
  },
});
