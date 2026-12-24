import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Greebles',
  summary: 'Tiny surface clutter makes it huge',
  meaning:
    'Lots of small raised boxes, ridges and slots cover a plain surface. They mean nothing in particular, but they make a machine look complicated and enormous.',
  ask: 'Add greebles: cover the plain hull with small raised blocks, slots and ridges in two or three sizes, aligned to a grid, denser along seams, with some plain panels left empty.',
  right: ['The object suddenly looks much bigger', 'The overall shape is still clear'],
  wrong: [
    'Detail so large that it changes the shape',
    'Recognizable parts such as wheels and pipes (that is kitbashing)',
    'The same block repeated in even rows',
  ],
  searches:
    'death star surface detail nurnies sci fi hull texture tiny boxes spaceship looks like a toy too smooth plain borg cube scale',
  confusedWith: [
    'kitbashing',
    'panel-lines',
    'displacement',
    'big-medium-small',
    'graybox',
    'circuit-board',
    'trim-sheet',
  ],
  order: 62,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
const vec3 backdrop = vec3(.52, .2, .09);
vec3 posed(vec3 p) { p.y -= .72; p.xz *= turn(.62); return p; }
// Boxes standing on one face, one to a square of the grid. at is the place on the face, up the height above it.
float blocks(vec2 at, float up, float size, float seed) {
  vec2 cell = floor(at / size), f = at - (cell + .5) * size, middle = (cell + .5) * size;
  float r = hash(cell + seed), k = hash(cell + seed + 5.), gap = size * .5 - max(abs(f.x), abs(f.y));
  // Beyond this square there may be another box, so never step past its edge
  float beyond = max(gap, 0.) + .012;
  bool stands = max(abs(middle.x), abs(middle.y)) < .6 && noise(middle * 3.6 + seed) > .42 && r > .25;
  if (!stands) return beyond;
  vec2 wide = size * (k > .66 ? vec2(.42, .2) : k > .33 ? vec2(.2, .42) : vec2(.36));
  return min(beyond, box(vec3(f, up), vec3(wide, size * (.12 + .3 * r)), .004));
}
float onFace(vec2 at, float up, float seed) {
  return up > .14 ? up - .1 : min(blocks(at, up, .19, seed), blocks(at + .03, up, .075, seed + 3.));
}
float shape(vec3 p) {
  vec3 q = posed(p), a = abs(q);
  float d = box(q, vec3(.68), .015);
  // A groove all the way round, in both versions
  float groove = max(abs(q.y - .16) - .035, .6 - max(a.x, a.z));
  if (on > .5 && d < .2) {
    float extra = a.y > max(a.x, a.z) ? onFace(q.xz, a.y - .68, 1.) : a.x > a.z ? onFace(q.zy, a.x - .68, 4.) : onFace(q.xy, a.z - .68, 8.);
    d = min(d, max(extra, .065 - abs(q.y - .16))) * .8;
  }
  return max(d, -groove);
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = posed(p);
  vec3 c = vec3(.36, .38, .41);
  if (abs(q.y - .16) < .036) return Material(vec3(.04), 0., .8, vec3(0.), 0., .3);
  // Raised parts are a little lighter, a few of them painted
  float raised = max(abs(q.x), max(abs(q.y), abs(q.z))) - .68;
  if (on > .5) c *= .85 + 4. * clamp(raised, 0., .1);
  return Material(c, .1, .55, vec3(0.), 0., .8);
}
`),
  },
});
