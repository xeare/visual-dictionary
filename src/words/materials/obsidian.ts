import { defineWord } from '../../dictionary/word';
import { cells } from '../../pictures/cells';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Obsidian',
  summary: 'Black volcanic glass with scooped chips',
  meaning:
    'Lava that cooled too fast to form crystals, so it is natural black glass. It breaks into smooth, shell-shaped scoops with razor-sharp edges. Used for ancient arrowheads and for fantasy blades.',
  ask: 'Make it obsidian: jet-black glossy natural glass, chipped into overlapping smooth scoops with sharp ridges between them and thin, jagged edges. Keep reflections crisp. Do not make it grainy or round.',
  right: ['Shallow scoops like seashells', 'Sharp, bright ridges on pure black'],
  wrong: ['Dull dark stone', 'Even, planned flat cuts (that is a faceted gem)', 'A smooth black ball'],
  searches:
    'black glass volcanic rock arrowhead dragonglass knife blade shard aztec minecraft portal shiny dark stone chipped knapped',
  confusedWith: ['faceted-gem', 'cracked-glass', 'hammered-metal', 'clear-coat'],
  order: 190,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${cells}
vec3 backdrop = vec3(.42, .6, .5);
vec3 local(vec3 p) { p.y -= .04; p.xy *= turn(.16); p.xz *= turn(-.3); return p; }
float outline(vec2 q) {
  float x = abs(q.x), up = clamp((q.y - .34) / 1.5, 0., 1.);
  float d = max(x - .6 * (1. - pow(up, 1.35)), .34 - q.y);
  d = min(d, max(x - .24, abs(q.y - .2) - .2));
  d = max(d, -(length(vec2(x - .37, q.y - .3)) - .1));
  return d + on * .014 * abs(sin(q.y * 26. + 2. * noise(q * 5.)));
}
float shape(vec3 p) {
  vec3 q = local(p);
  float d = outline(q.xy);
  return max(d, abs(q.z) - .2 * sqrt(clamp(-d * 3.2, .0, 1.)) - .004) * .55;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  Cell c = cells(vec3(q.xy * vec2(2.9, 3.7), 2.5));
  vec3 bowl = vec3(c.toward.xy, 0.);
  bowl.xy += .03 * bowl.xy * sin(length(c.toward) * 45.);
  n = normalize(n + on * (bowl * .5 + .08 * vec3(hash(c.id) - .5, hash(c.id + 3.) - .5, 0.)));
  vec3 stone = vec3(.035, .035, .04) * (.6 + .8 * noise(p * 30.));
  return Material(mix(stone, vec3(.004), on), 0., mix(.75, .04, on), vec3(0.), 0., mix(1., 2.6, on));
}
`),
  },
});
