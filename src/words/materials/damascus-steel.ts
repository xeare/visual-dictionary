import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Damascus steel',
  summary: 'Flowing watery lines in a blade',
  meaning:
    'Layers of light and dark steel are folded and hammered together, then dipped in acid to bring them out. The blade shows flowing lines like water, smoke or map contours. Also called pattern-welded steel.',
  ask: 'Make the blade damascus steel: dense, flowing contour lines of light and dark grey that ripple along it like water, on smooth metal, with a plain polished cutting edge.',
  right: ['Lines flow, bend and close into loops', 'Only light and dark steel, on a smooth surface'],
  wrong: [
    'Straight brushed streaks (that is anisotropy)',
    'Carved ornament (that is engraving)',
    'Brown rings (that is wood grain)',
  ],
  searches:
    'damascus pattern welded folded steel katana sword knife blade wavy lines watery swirls viking legendary weapon forged valyrian',
  confusedWith: ['anisotropy', 'wood-grain', 'engraving', 'banded-agate'],
  order: 186,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.2, .24, .1);
vec3 local(vec3 p) { p -= vec3(.2, .03, 0.); p.xy *= turn(-.24); p.xz *= turn(.12); return p; }
float edgeAt(float y) { return -.3 + .74 * sqrt(clamp(y / 1.05, 0., 1.)); }
float blade(vec3 q) {
  float thick = .055 * clamp((edgeAt(q.y) - q.x) / .5, 0., 1.);
  return max(max(-.3 - q.x, (q.x - edgeAt(q.y)) * .6), max(max(q.y - 1.2, -q.y), abs(q.z) - thick));
}
float handle(vec3 q) { return box(q - vec3(-.1, 1.46, 0.), vec3(.115, .28, .075), .05); }
float board(vec3 p) { return box(p - vec3(0., .08, 0.), vec3(1.05, .08, .55), .04); }
float shape(vec3 p) {
  vec3 q = local(p);
  return min(min(blade(q), handle(q)), board(p)) * .8;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  if (blade(q) > min(handle(q), board(p))) {
    float grain = noise(p * vec3(3., 30., 30.));
    if (handle(q) < board(p)) return Material(vec3(.05, .02, .012), 0., .35, vec3(0.), .3, 1.);
    return Material(mix(vec3(.42, .2, .075), vec3(.55, .3, .13), grain), 0., .6, vec3(0.), 0., 1.);
  }
  vec2 u = q.xy + .1 * (vec2(noise(q.xy * 5.), noise(q.xy * 5. + 9.)) - .5);
  float v = noise(u * vec2(3.4, 2.5) + 1.7) * 13. + noise(u * 8. + 5.) * 2.4 + u.x * 9.;
  float line = smoothstep(-.35, .35, sin(v * 6.2832));
  float bevel = smoothstep(.09, .075, edgeAt(q.y) - q.x);
  vec3 steel = mix(vec3(.52, .54, .57), mix(vec3(.1, .105, .115), vec3(.72, .74, .77), line), on);
  return Material(mix(steel, vec3(.85, .87, .9), bevel), .5, .32, vec3(0.), 0., 1.);
}
`),
  },
});
