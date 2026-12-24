import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Wonky shapes',
  summary: 'Crooked on purpose, full of charm',
  meaning:
    'Nothing is perfectly straight: walls bulge, roofs sag, chimneys lean. The crookedness looks handmade and friendly, like a picture book, while doors and windows stay easy to recognize.',
  ask: 'Use wonky shapes: bend walls, lean the chimney, sag the roof and skew doors and windows, with no two parallel lines. Keep the building recognizable and solid on the ground.',
  right: ['No two lines are quite parallel', 'It still looks like it can stand'],
  wrong: [
    'Perfectly straight, like a technical drawing',
    'So bent that you cannot tell what it is',
    'Every building crooked in the same way',
  ],
  searches:
    'crooked house tim burton dr seuss cartoon building bendy leaning whimsical fairy tale storybook too straight boring stiff stylized warped',
  confusedWith: ['taper', 'exaggerated-proportions', 'shape-language'],
  order: 92,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
const vec3 backdrop = vec3(.36, .2, .5);
// Undoes the crookedness, so the straight house can be measured
vec3 posed(vec3 p) {
  p.xz *= turn(.5);
  if (on < .5) return p;
  float y = p.y;
  p.x += .24 * sin(y * 2.3) - .06 * y * y;
  p.xz /= .8 + .32 * sin(y * 2.1 + .3);
  p.xy *= turn(.12 * sin(y * 3.));
  p.y += .07 * sin(p.x * 3.4 + 1.) * smoothstep(.5, 1., y);
  return p;
}
float shape(vec3 p) {
  vec3 q = posed(p);
  float d = box(q - vec3(0., .46, 0.), vec3(.48, .46, .42), .02);
  float roof = max(dot(vec2(abs(q.x), q.y - 1.62), normalize(vec2(.78, .6))) , abs(q.z) - .52);
  roof = max(roof, .88 - q.y);
  d = min(d, roof);
  vec3 s = q - vec3(-.32, 1.36, -.08);
  if (on > .5) s.xy *= turn(-.12);
  d = min(d, box(s, vec3(.085, .32, .085), .015));
  d = min(d, box(s - vec3(0., .33, 0.), vec3(.115, .04, .115), .015));
  return d * .6;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = posed(p);
  vec3 c = vec3(.88, .74, .5);
  bool front = q.z > .4 && q.y < 1.4;
  if (q.y > .885 && !(q.z > .505)) c = vec3(.09, .3, .42) * (.7 + .4 * step(.2, fract(q.y * 9. + .3 * floor(q.z * 8.))));
  if (q.z > .505) c = vec3(.5, .27, .12);
  if (dot(vec2(abs(q.x), q.y - 1.62), normalize(vec2(.78, .6))) > .012 && q.z < .1 && q.y > 1.1) c = vec3(.5, .15, .1);
  if (front && q.z < .5) {
    vec2 door = vec2(q.x + .18, q.y - .28);
    if (abs(door.x) < .15 && door.y < .24) c = vec3(.32, .13, .06);
    if (abs(door.x) < .115 && door.y < .205) c = length(door - vec2(.075, -.03)) < .02 ? vec3(.9, .7, .2) : vec3(.62, .2, .1);
    vec2 w = abs(vec2(q.x - .24, q.y - .52));
    if (max(w.x, w.y) < .15) c = vec3(.32, .13, .06);
    if (max(w.x, w.y) < .12 && min(w.x, w.y) > .013) return Material(vec3(.9, .7, .2), 0., .4, vec3(.75, .42, .08), 0., .8);
  }
  if (n.x < -.3 && q.y < .88) {
    vec2 w = abs(vec2(q.z, q.y - .5));
    if (max(w.x, w.y) < .16) c = vec3(.32, .13, .06);
    if (max(w.x, w.y) < .13 && min(w.x, w.y) > .013) return Material(vec3(.9, .7, .2), 0., .4, vec3(.75, .42, .08), 0., .8);
  }
  return Material(c, 0., .85, vec3(0.), 0., .4);
}
`),
  },
});
