import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Foam rubber',
  summary: 'Soft block full of tiny holes',
  meaning:
    'Soft, squeezable material full of air pockets, like a sponge or a cushion filling. The surface is covered in round holes of mixed sizes, dark inside, with thin soft edges between them. It never shines.',
  ask: 'Make it foam rubber: a soft, matte, sponge-like block covered in round open holes of many sizes, dark inside, with thin edges between them. The holes must be real, even along the outline.',
  right: ['Holes of many sizes, dark inside', 'Holes cut into the outline too'],
  wrong: [
    'Dark dots painted on a smooth block',
    'White bubbles on water (that is foam)',
    'Six-sided holes in rows (that is honeycomb)',
  ],
  searches:
    'sponge spongebob cleaning kitchen cushion mattress soft holes porous squishy yellow packing styrofoam bread cheese',
  confusedWith: ['foam', 'honeycomb', 'coral', 'concrete', 'soft-body', 'bubble-wrap'],
  order: 119,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.35, .5, .72);
vec3 local(vec3 p) { p -= vec3(0., .62, 0.); p.xz *= turn(-.5); return p; }
float pad(vec3 q) { return box(q - vec3(0., .58, 0.), vec3(1.04, .09, .64), .07); }
float holes(vec3 q, float size) {
  vec3 u = q / size, id = floor(u), f = fract(u) - .5;
  float r = .16 + .3 * hash(id + 3.);
  return (length(f - (.46 - r) * 2. * (vec3(hash(id), hash(id + 7.), hash(id + 13.)) - .5)) - r) * size;
}
float block(vec3 q) {
  float d = box(q, vec3(1., .54, .6), .1);
  if (on > .5 && d < .05) d = max(d, -min(holes(q + 3.1, .2), min(holes(q + 7.7, .125), holes(q + 1.3, .08))));
  return d;
}
float shape(vec3 p) { vec3 q = local(p); return min(block(q), pad(q)) * .8; }
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  if (pad(q) < .006) return Material(vec3(.03, .22, .08) * (.5 + noise(q * 60.)), 0., .95, vec3(0.), 0., 1.);
  float deep = smoothstep(.0, -.12, box(q, vec3(1., .54, .6), .1));
  return Material(vec3(.95, .62, .08) * mix(vec3(1.), vec3(.5, .33, .2), deep * on), 0., .95, vec3(0.), 0., 1.);
}
`),
  },
});
