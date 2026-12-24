import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Kintsugi',
  summary: 'Broken pottery mended with gold seams',
  meaning:
    'A Japanese way of mending broken pottery with lacquer and gold. The cracks are not hidden: they become shining gold lines, raised a little. In games it often marks something healed, ancient or powerful.',
  ask: 'Use kintsugi: fill the cracks with raised, shiny gold seams of varying thickness that follow believable break lines from edge to edge. Keep the pieces between them plain and matte.',
  right: ['Gold lines meet at break points and run to the rim', 'Seams shine, the pottery stays matte'],
  wrong: [
    'Dark, empty cracks',
    'Swirly gold decoration that no break would make',
    'Veins that belong to the stone (that is marble veining)',
  ],
  searches:
    'gold cracks golden veins repaired broken bowl pottery ceramic japanese mended healed seams kintsukuroi glowing cracks vase cup',
  confusedWith: ['marble-veining', 'fracture', 'decals', 'crackle-glaze', 'gold-leaf'],
  order: 192,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.55, .2, .16);
float bowl(vec3 p) {
  vec3 q = p - vec3(0., 1.08, 0.);
  float d = max(abs(length(q * vec3(1., 1.06, 1.)) - .94) - .035, q.y - .02) - .02;
  return min(d, cylinder(p - vec3(0., .1, 0.), .34, .1));
}
// Distance to the nearest break between two pieces.
float seam(vec3 p) {
  vec3 g = p * 1.75 + vec3(.35, .2, .6), cell = floor(g), nearest = vec3(0.);
  g += .13 * (vec3(noise(p * 6.), noise(p * 6. + 4.), noise(p * 6. + 8.)) - .5);
  float best = 9., edge = 9.;
  for (int k = 0; k < 2; k++)
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
      vec3 c = cell + vec3(x, y, z), way = c + vec3(hash(c), hash(c + 31.7), hash(c + 73.1)) - g;
      if (k == 0) { if (dot(way, way) < best) { best = dot(way, way); nearest = way; } }
      else if (dot(way - nearest, way - nearest) > .001) edge = min(edge, dot(.5 * (way + nearest), normalize(way - nearest)));
    }
  return edge;
}
float shape(vec3 p) { return bowl(p) * .85; }
Material material(vec3 p, inout vec3 n) {
  float d = seam(p), wide = .042 + .03 * noise(p * 5.), line = smoothstep(wide, wide - .02, d);
  vec3 clay = vec3(.055, .085, .1) * (1. + .35 * fbm(p * 8.));
  vec3 pottery = mix(clay, vec3(.005), smoothstep(.028, .012, d) * (1. - on));
  float gold = line * on;
  if (gold > 0.) n = normalize(n + .35 * (vec3(noise(p * 14.), noise(p * 14. + 5.), noise(p * 14. + 9.)) - .5));
  return Material(mix(pottery, vec3(1., .66, .2), gold), gold, mix(.55, .22, gold), vec3(.22, .11, .015) * gold, 0., 1.);
}
`),
  },
});
