import { defineWord } from '../../dictionary/word';
import { cells } from '../../pictures/cells';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Crackle glaze',
  summary: 'Web of fine cracks under gloss',
  meaning:
    'The glassy coat on pottery shrinks as it cools and splits into a net of hair-thin cracks. Ink or tea darkens the lines. The surface still feels smooth and shiny, and the pot is not broken. Also called crazing.',
  ask: 'Add a crackle glaze: a net of hair-thin dark lines under a smooth glossy ceramic coat, with a few larger cells divided by finer, fainter lines. Do not open gaps or break the outline.',
  right: ['Thin lines meet and close into small cells', 'Highlights pass over the lines unbroken'],
  wrong: [
    'Deep, open gaps between pieces (that is cracked mud)',
    'Thick gold lines (that is kintsugi)',
    'Wandering lines that never close into cells (that is marble veining)',
  ],
  searches:
    'crazing craquelure cracked ceramic pottery porcelain celadon vase teacup glaze fine cracks spiderweb lines old china antique raku',
  confusedWith: ['kintsugi', 'marble-veining', 'cracked-mud', 'voronoi-cells', 'cracked-glass', 'bone'],
  order: 193,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${cells}
vec3 backdrop = vec3(.42, .19, .11);
float shape(vec3 p) {
  float d = length((p - vec3(0., .64, 0.)) * vec3(1., 1.06, 1.)) - .62;
  d = blend(d, cylinder(p - vec3(0., 1.2, 0.), .15, .36), .34);
  d = blend(d, ring(p - vec3(0., 1.57, 0.), .19, .045), .08);
  return min(d, cylinder(p - vec3(0., .05, 0.), .33, .03) - .02) * .9;
}
Material material(vec3 p, inout vec3 n) {
  vec3 bent = p + .035 * (vec3(noise(p * 7.), noise(p * 7. + 4.), noise(p * 7. + 8.)) - .5);
  float bold = smoothstep(.04, .012, cells(bent * 5.2 + 2.).edge);
  float fine = smoothstep(.07, .015, cells(bent * 11. + 7.).edge) * .5;
  vec3 glaze = mix(vec3(.36, .58, .46), vec3(.5, .68, .55), noise(p * 3.));
  return Material(mix(glaze, vec3(.07, .045, .03), on * max(bold, fine)), 0., .3, vec3(0.), 1., 1.);
}
`),
  },
});
