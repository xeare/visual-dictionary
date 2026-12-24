import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Heat tint',
  summary: 'Blue and gold bands on steel',
  meaning:
    'Steel or titanium that got very hot keeps bands of color: pale straw furthest from the heat, then bronze, purple and blue closest to it. It is seen beside welds, on exhaust pipes and on fired gun barrels.',
  ask: 'Add heat tint to the bare metal: smooth bands in a fixed order outward from the hottest point, blue, purple, bronze, then pale straw, fading into plain steel. Keep the metal shiny.',
  right: ['Colors always in the same order away from the heat', 'Still clearly shiny metal'],
  wrong: [
    'Rainbow colors all over (that is iridescence)',
    'Black soot (that is charring)',
    'Glowing red-hot metal (that is emissive)',
  ],
  searches:
    'welding weld exhaust pipe titanium burnt metal rainbow blue purple gold tempering colors motorcycle barrel overheated steel anodized',
  confusedWith: ['iridescence', 'charring', 'metallic'],
  order: 84,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.6, .67, .72);
vec3 local(vec3 p) { p.y -= .62; p.xz *= turn(-.5); return p; }
float bead(vec3 q) { return length(vec2(length(q.yz) - .59, q.x)) - .05 - .012 * sin(atan(q.y, q.z) * 46.); }
float shape(vec3 p) {
  vec3 q = local(p);
  return min(max(abs(length(q.yz) - .56) - .045, abs(q.x) - 1.12), bead(q)) * .85;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p), c = vec3(.62, .64, .66);
  float d = abs(q.x) + .07 * (fbm(q * 3.) - .5);
  vec3 tint = mix(c, vec3(.98, .72, .3), smoothstep(.95, .72, d));
  tint = mix(tint, vec3(.85, .33, .1), smoothstep(.68, .56, d));
  tint = mix(tint, vec3(.4, .06, .42), smoothstep(.55, .45, d));
  tint = mix(tint, vec3(.04, .1, .68), smoothstep(.42, .32, d));
  tint = mix(tint, vec3(.22, .52, .8), smoothstep(.24, .12, d));
  float weld = step(bead(q), .004);
  return Material(mix(mix(c, tint, on), vec3(.5), weld), 1., .3, vec3(0.), 0., 1.);
}
`),
  },
});
