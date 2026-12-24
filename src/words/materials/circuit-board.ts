import { defineWord } from '../../dictionary/word';
import { closeUp } from '../../pictures/close-up';

export default defineWord({
  name: 'Circuit board',
  summary: 'Copper lines linking tiny parts',
  meaning:
    'The flat board inside electronics. Thin copper lines run between metal dots and black chips, always straight or turning at 45 degrees, on glossy, usually green, plastic. A common pattern for sci-fi walls and floors.',
  ask: 'Add a circuit board pattern: thin parallel copper traces on glossy green, turning only at 45 degrees, each ending in a round metal pad, grouped around black chips. No curves and no random crossings.',
  right: ['Lines turn only at 45 degrees', 'Every line ends at a dot or a chip'],
  wrong: ['Random curved wires', 'Lines that cross each other', 'A plain maze with no parts'],
  searches:
    'pcb motherboard electronics computer chip tech sci-fi cyber green gold lines traces microchip hacker robot tron',
  confusedWith: ['panel-lines', 'greebles', 'cyberpunk', 'engraving'],
  order: 198,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: closeUp(/* glsl */ `
// Parallel lines leaving a chip's right side, bending once, each ending in a pad: trace, pad, hole.
// "most" is how many run on each side of the middle one; "reach" is the shortest and the extra length.
vec3 bundle(vec2 q, float seed, float most, vec2 reach) {
  const float gap = .062;
  float bend = .1 + .2 * hash(vec2(seed, 2.)), way = hash(vec2(seed, 5.)) > .5 ? 1. : -1.;
  float slope = clamp(q.x - bend * .5, 0., bend) * way, y = q.y - slope, line = clamp(floor(y / gap + .5), -most, most);
  float stop_ = reach.x + reach.y * hash(vec2(line, seed)), off = abs(y - line * gap);
  float turning = step(bend * .5, q.x) * step(q.x, bend * 1.5);
  float trace = max(off * mix(1., .707, turning) - .0085, max(-q.x, q.x - stop_));
  float shift = clamp(stop_ - bend * .5, 0., bend) * way;
  float pad = length(q - vec2(stop_, line * gap + shift)) - .026;
  return vec3(trace, pad, pad + .015);
}
// All four sides of a chip. Lines on side "facing", toward the other chip, stay short of it.
vec3 quarter(vec2 p, vec2 at, float wide, float seed, float most, int facing) {
  vec3 d = vec3(9.);
  for (int i = 0; i < 4; i++) {
    vec2 q = (p - at) * turn(PI * .5 * float(i));
    if (q.x > abs(q.y) * .35) d = min(d, bundle(q - vec2(wide, 0.), seed + float(i), most, i == facing ? vec2(.17, .17) : vec2(.24, .5)));
  }
  return d;
}
float chip(vec2 p, vec2 at, float wide) { return box(p - at, vec2(wide), .015); }
const vec2 one = vec2(-.42, .12), two = vec2(.92, -.42);
float chips(vec2 p) { return min(chip(p, one, .3), chip(p, two, .22)); }
float legs(vec2 p) {
  vec2 a = abs(p - one), b = abs(p - two);
  float d = max(max(max(a.x, a.y) - .345, abs(fract(min(a.x, a.y) / .062 + .5) - .5) * .062 - .014), min(a.x, a.y) - .27);
  return min(d, max(max(max(b.x, b.y) - .265, abs(fract(min(b.x, b.y) / .062 + .5) - .5) * .062 - .014), min(b.x, b.y) - .2));
}
vec3 traces(vec2 p) { return min(quarter(p, one, .33, 3., 4., 0), quarter(p, two, .25, 14., 3., 2)); }
float height(vec2 p) {
  float h = .07 * smoothstep(.0, -.01, chips(p));
  h = max(h, .03 * smoothstep(.004, -.004, legs(p)));
  if (on < .5) return h;
  vec3 t = traces(p);
  h = max(h, .007 * smoothstep(.004, -.003, t.x));
  return max(h, .011 * smoothstep(.004, -.003, t.y)) - .02 * smoothstep(.003, -.003, t.z);
}
Look look(vec2 p, float h, inout vec3 n) {
  if (chips(p) < 0.) {
    float dot_ = min(length(p - one - vec2(-.22, .22)), length(p - two - vec2(-.15, .15))) - .025;
    vec2 q = p - one;
    float mark = max(abs(q.x) - .16, abs(abs(q.y) - .035) - .012);
    return Look(mix(vec3(.018), vec3(.3), smoothstep(.003, -.003, min(dot_, mark))), 0., .45);
  }
  if (legs(p) < 0.) return Look(vec3(.75, .76, .78), .7, .35);
  vec3 board = vec3(.01, .17, .075);
  if (on < .5) return Look(board, 0., .3);
  vec3 t = traces(p);
  if (t.z < 0.) return Look(vec3(.01), 0., .8);
  if (t.y < 0.) return Look(vec3(1., .7, .28), .7, .35);
  return Look(mix(board, vec3(.28, .5, .12), smoothstep(.003, -.003, t.x)), 0., .3);
}
`),
  },
});
