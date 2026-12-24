import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Metal flakes',
  summary: 'Tiny sparkles deep in the paint',
  meaning:
    'Tiny flat bits of metal mixed into paint, all lying at slightly different angles. Only the ones facing the light flash, so it glitters, most near the highlight, and twinkles as you move. Common on cars, helmets and nail polish.',
  ask: 'Add metal flakes: tiny sparkling specks inside the paint, each facing a slightly different way, brightest around the highlight and twinkling as the view moves, under a smooth glossy top layer.',
  right: ['Separate bright specks, crowded near the highlight', 'The top surface still looks smooth'],
  wrong: [
    'Even white dots everywhere, like snow',
    'A grainy, rough surface',
    'The whole object turning into plain metal',
  ],
  searches:
    'car paint sparkle glitter glittery sparkly metallic paint nail polish candy paint shimmer specks bowling ball helmet twinkle glints',
  confusedWith: [
    'clear-coat',
    'metallic',
    'iridescence',
    'sequins',
    'galvanized-spangle',
    'geode',
    'carbon-fiber',
  ],
  order: 52,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.75, .62, .3);
float shape(vec3 p) {
  // A racing helmet: a shell with a visor opening, resting on its rim.
  vec3 q = p - vec3(0., .82, 0.);
  q.xz *= turn(.55);
  float shell = length(q * vec3(1.04, 1., .92)) - .82;
  shell = blend(shell, box(q - vec3(0., -.5, .28), vec3(.46, .26, .48), .2), .25);
  float gap = box(q - vec3(0., .02, .85), vec3(.62, .21, .42), .12);
  return min(max(max(shell, -gap), -p.y), length(q * vec3(1.04, 1., .95)) - .755);
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = p - vec3(0., .82, 0.);
  q.xz *= turn(.55);
  if (box(q - vec3(0., .02, .85), vec3(.62, .21, .42), .12) < .012) return Material(vec3(.02), 0., .06, vec3(0.), 1., 1.);
  vec3 light = normalize(vec3(-.55, .85, .6)), eye = normalize(vec3(0., 1.45, 5.2) - p), h = normalize(light + eye);
  vec3 glint = vec3(0.);
  for (int i = 0; i < 2; i++) {
    float size = i == 0 ? 34. : 52.;
    vec3 g = p * size + float(i) * 17., cell = floor(g);
    vec3 tilt = vec3(hash(cell), hash(cell + 19.3), hash(cell + 47.9)) - .5;
    float faces = dot(normalize(n + tilt * 1.15), h);
    float dot_ = smoothstep(.62, .3, length(fract(g) - .5));
    glint += dot_ * smoothstep(.955, .995, faces) * mix(vec3(.5, .8, 1.), vec3(1.), hash(cell + 3.)) * (i == 0 ? 2.2 : 1.3);
  }
  return Material(vec3(.015, .09, .42), 0., .35, glint * on, 1., 1.);
}
`),
  },
});
