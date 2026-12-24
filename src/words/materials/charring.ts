import { defineWord } from '../../dictionary/word';
import { cells } from '../../pictures/cells';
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
  confusedWith: ['heat-tint', 'embers', 'grime'],
  order: 216,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${cells}
vec3 backdrop = vec3(.4, .5, .58);
vec3 local(vec3 p) { p.y -= .84; p.xz *= turn(.6); return p; }
float shape(vec3 p) {
  vec3 q = local(p);
  float d = max(box(q, vec3(.44, .92, .44), .035), dot(q, normalize(vec3(.35, 1., .2))) - .76);
  return d * .9;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  float r = length(q.xz - vec2(.7, -.9) + .06 * noise(q * vec3(3., .8, 3.))) * 9.;
  float late = smoothstep(.3, .95, fract(r)) * smoothstep(1., .95, fract(r));
  vec3 wood = mix(vec3(.6, .36, .17), vec3(.34, .16, .06), late * .8);
  float burn = q.y + .28 + .5 * (fbm(q * vec3(3.4, 1.6, 3.4)) - .5);
  float scorch = on * smoothstep(-.4, .02, burn), black = on * smoothstep(-.02, .05, burn);
  Cell c = cells((q + .02 * noise(q * 9.)) * vec3(8., 6., 8.) + 4.);
  float gap = smoothstep(.1, .03, c.edge), rim = smoothstep(.26, .1, c.edge);
  vec3 out_ = -c.toward + n * dot(n, c.toward);
  n = normalize(n + black * (out_ * (.12 + .8 * rim) + .25 * (vec3(noise(q * 30.), noise(q * 30. + 5.), noise(q * 30. + 9.)) - .5)));
  vec3 coal = mix(vec3(.022, .021, .023), vec3(.2, .19, .185), smoothstep(.55, .75, fbm(q * 6. + 7.)) * .8);
  coal *= 1. - .95 * gap;
  vec3 color = mix(mix(wood, vec3(.075, .028, .01), scorch), coal, black);
  return Material(color, 0., mix(.6, .42, black), vec3(0.), 0., mix(1., 1. - gap, black));
}
`),
  },
});
