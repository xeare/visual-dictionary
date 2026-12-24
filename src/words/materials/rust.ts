import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Rust',
  summary: 'Orange-brown crust eating into iron',
  meaning:
    'Iron and steel left in the wet grow a rough, flaky, orange-brown crust. It starts in patches and spreads. Rust is dull and dusty, while the metal still showing between the patches keeps its shine.',
  ask: 'Add rust: rough, matte patches from dark brown to bright orange, spreading unevenly over bare metal, with clean shiny metal left between them. Do not tint the whole object orange.',
  right: [
    'Patches in several browns and oranges, with ragged edges',
    'Rusty parts are dull, bare metal still shines',
  ],
  wrong: [
    'One even orange tint over everything',
    'Rust that shines like metal',
    'Green crust on copper (that is patina)',
  ],
  searches:
    'rusty corroded corrosion old iron metal orange brown decay abandoned weathered oxidized oxide scrap flaky neglected shipwreck',
  confusedWith: [
    'patina',
    'edge-wear',
    'grime',
    'peeling-paint',
    'galvanized-spangle',
    'cast-iron',
    'water-stains',
    'barnacles',
  ],
  order: 212,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.2, .36, .42);
float hex(vec2 q, float r) { q = abs(q); return max(q.x * .866 + q.y * .5, q.y) - r; }
float shape(vec3 p) {
  p.xz *= turn(.35);
  float head = max(hex(p.xz, .74), abs(p.y - .25) - .25);
  head = max(head, length(p - vec3(0., .25, 0.)) - .84);
  float a = atan(p.z, p.x), thread = abs(fract(p.y * 5.5 + a / 6.2832) - .5);
  float shaft = max(length(p.xz) - .36 - thread * .13, p.y - 1.62);
  return min(head, shaft * .7);
}
Material material(vec3 p, inout vec3 n) {
  float big = fbm(p * 2.6 + 3.), fine = fbm(p * 13.);
  float rust = on * smoothstep(.4, .47, big + (fine - .5) * .35);
  vec3 crust = mix(vec3(.13, .035, .015), vec3(.62, .19, .035), smoothstep(.3, .62, fine));
  crust = mix(crust, vec3(.85, .36, .08), smoothstep(.55, .7, fbm(p * 6. + 9.)) * .7);
  n = normalize(n + rust * .55 * (vec3(noise(p * 30.), noise(p * 30. + 7.), noise(p * 30. + 15.)) - .5));
  return Material(mix(vec3(.6, .63, .67), crust, rust), 1. - rust, mix(.24, .95, rust), vec3(0.), 0., 1.);
}
`),
  },
});
