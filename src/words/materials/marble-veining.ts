import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';
import { pawn } from '../../pictures/shapes';

export default defineWord({
  name: 'Marble veining',
  summary: 'Dark wandering veins through polished stone',
  meaning:
    'Marble has thin mineral veins that wander, fork and fade as they run through the stone. A few strong ones cross the piece and many faint ones branch off them. The surface is usually polished.',
  ask: 'Add marble veining: a few bold grey veins that wander diagonally, fork and fade, plus fainter fine ones, on a polished pale stone. Keep them uneven and do not repeat a pattern.',
  right: ['Veins change thickness, fork and fade out', 'Large calm areas are left between them'],
  wrong: [
    'Veins all the same thickness, like a net',
    'Cloudy grey blotches with no lines',
    'Gold lines along breaks (that is kintsugi)',
  ],
  searches:
    'marbled stone countertop carrara kitchen bathroom statue luxury polished rock veins lines swirls palace floor temple column',
  confusedWith: [
    'wood-grain',
    'kintsugi',
    'subsurface-scattering',
    'crackle-glaze',
    'banded-agate',
    'terrazzo',
    'mycelium',
    'procedural-texture',
  ],
  order: 184,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${pawn}
vec3 backdrop = vec3(.07, .2, .17);
float shape(vec3 p) { return pawn(p / 1.28) * 1.28 * .8; }
float vein(vec3 p, float scale, float wide) {
  vec3 q = p + .55 * (vec3(fbm(p * 1.7), fbm(p * 1.7 + 5.), fbm(p * 1.7 + 11.)) - .5);
  float d = abs(noise(q * scale) - .5);
  return smoothstep(wide * (.3 + 1.4 * noise(p * 3. + 4.)), 0., d);
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = p + vec3(0., p.x * .8, 0.);
  float bold = vein(q + 2.3, 1.9, .05), fine = vein(q * 1.3 + 8., 4.4, .035) * .5;
  float haze = smoothstep(.12, .0, abs(noise((q + 2.3) * 1.9) - .5)) * .22;
  float dark = on * clamp(bold * .95 + fine + haze, 0., 1.);
  return Material(mix(vec3(.86, .85, .82), vec3(.1, .115, .14), dark), 0., .13, vec3(0.), .35, 1.);
}
`),
  },
});
