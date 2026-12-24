import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Charring',
  summary: 'Burnt black wood split into blocks',
  meaning:
    'Fire turns the surface of wood into black charcoal. As it shrinks it splits into a grid of small blocks, like crocodile skin, with a brown scorched zone where the burning stopped.',
  ask: 'Add charring: deep black, split into small uneven blocks by cracks along and across the grain, slightly silvery on top, with grey ash and a brown scorched zone fading into clean wood.',
  right: ['Black surface broken into small blocks', 'Brown scorch between the black and the clean wood'],
  wrong: [
    'Smooth black paint',
    'Glowing orange specks (those are embers)',
    'Colored bands on metal (that is heat tint)',
  ],
  searches:
    'burnt burned wood charcoal scorched fire damage black log campfire house alligator char ash coal blackened shou sugi ban',
  confusedWith: ['heat-tint', 'embers', 'grime', 'tree-bark'],
  order: 216,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.4, .5, .58);
vec3 local(vec3 p) { p.y -= .84; p.xz *= turn(.6); return p; }
float shape(vec3 p) {
  vec3 q = local(p);
  float d = max(box(q, vec3(.44, .92, .44), .035), dot(q, normalize(vec3(.35, 1., .2))) - .76);
  return d * .9;
}
// Height of the charcoal on one face: long cracks run with the grain, short ones cross it.
float block(vec2 u) {
  u += .035 * (vec2(noise(u * 6.), noise(u * 6. + 5.)) - .5);
  float across = u.x * 6.4 + .3, column = floor(across), along = u.y * (3.6 + 1.8 * hash(vec2(column, 2.))) + 9. * hash(vec2(column, 5.));
  float row = floor(along), side = min(fract(across), 1. - fract(across)) / 6.4, end = 1.;
  if (hash(vec2(column, row)) > .15) end = fract(along) / 4.5;
  if (hash(vec2(column, row + 1.)) > .15) end = min(end, (1. - fract(along)) / 4.5);
  return smoothstep(.004, .03, min(side, end)) * (.8 + .2 * hash(vec2(column, row + 7.)));
}
float coalAt(vec3 q, vec3 face) {
  return face.y > max(face.x, face.z) ? block(q.xz) : face.x > face.z ? block(q.zy + 3.) : block(q.xy);
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  float r = length(q.xz - vec2(.7, -.9) + .06 * noise(q * vec3(3., .8, 3.))) * 9.;
  float late = smoothstep(.3, .95, fract(r)) * smoothstep(1., .95, fract(r));
  vec3 wood = mix(vec3(.6, .36, .17), vec3(.34, .16, .06), late * .8);
  float burn = q.y + .28 + .5 * (fbm(q * vec3(3.4, 1.6, 3.4)) - .5);
  float scorch = on * smoothstep(-.4, .02, burn), black = on * smoothstep(-.02, .05, burn);
  vec3 face = n;
  face.xz *= turn(.6);
  face = abs(face);
  const float e = .004;
  float high = coalAt(q, face), gap = smoothstep(.45, .1, high);
  vec3 slope = (vec3(coalAt(q + vec3(e, 0., 0.), face), coalAt(q + vec3(0., e, 0.), face), coalAt(q + vec3(0., 0., e), face)) - high) / e;
  slope.xz *= turn(-.6);
  n = normalize(n + black * (.16 * (vec3(noise(q * 30.), noise(q * 30. + 5.), noise(q * 30. + 9.)) - .5) - slope * .022));
  vec3 coal = mix(vec3(.022, .021, .023), vec3(.2, .19, .185), smoothstep(.55, .75, fbm(q * 6. + 7.)) * .8);
  coal *= 1. - .95 * gap;
  vec3 color = mix(mix(wood, vec3(.075, .028, .01), scorch), coal, black);
  return Material(color, 0., mix(.6, .42, black), vec3(0.), 0., mix(1., 1. - gap, black));
}
`),
  },
});
