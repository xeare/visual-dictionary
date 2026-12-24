import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Mother of pearl',
  summary: 'Pastel shimmer inside a seashell',
  meaning:
    'The smooth, shiny lining of some seashells. Soft pink, green and blue swirl over creamy white and slide as you tilt it. Cut into thin pieces, it decorates boxes, buttons and guitars.',
  ask: 'Use mother of pearl: a glossy cream-white surface with soft, wavy bands of pastel pink, green and blue that slide with the viewing angle. Keep it pale and milky, never neon or full rainbow.',
  right: ['Soft pastel bands over creamy white', 'Colors slide when it tilts'],
  wrong: [
    'Strong rainbow rings (that is iridescence)',
    'Separate patches of fire (that is opalescence)',
    'Plain white plastic',
  ],
  searches:
    'nacre abalone shell pearl oyster seashell inlay guitar button pastel shimmer pearlescent white mermaid pearly',
  confusedWith: ['iridescence', 'opalescence', 'holographic-foil', 'clear-coat'],
  order: 81,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.1, .3, .4);
vec3 local(vec3 p) { p -= vec3(0., .82, 0.); p.yz *= turn(.18); return p; }
float bowl(vec3 q) {
  float a = atan(q.x, q.y + .75);
  float wide = 1. + .012 * cos(a * 34.);
  vec3 k = vec3(q.x / 1.05, q.y / .82, (q.z - .16) / .5) / wide;
  float d = (length(k) - 1.) * .5;
  return max(abs(d) - .022, q.z - .16 - .03 * sin(q.x * 5.));
}
float pearl(vec3 q) { return length(q - vec3(.26, -.3, .02)) - .17; }
float shape(vec3 p) { vec3 q = local(p); return min(bowl(q), pearl(q)) * .8; }
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  bool ball = pearl(q) < .005;
  vec3 k = vec3(q.x / 1.05, q.y / .82, (q.z - .16) / .5);
  if (!ball && length(k) > 1.) return Material(vec3(.2, .15, .12) * (.6 + .8 * noise(vec3(q.xy * 3., q.z * 30.))), 0., .8, vec3(0.), 0., 1.);
  float facing = max(dot(n, normalize(vec3(0., 1.45, 5.2) - p)), 0.);
  float flow = 2.1 * fbm(q * vec3(1.6, 2.6, 2.)) + .9 * length(q.xy - vec2(0., -.7)) + .8 * facing + .05 * sin(length(q.xy - vec2(0., -.8)) * 70.);
  vec3 hue = .5 + .5 * cos(2. * PI * (flow * 1.5 + vec3(0., .36, .62)));
  vec3 cream = vec3(.8, .77, .72);
  vec3 c = mix(cream, mix(cream, vec3(1.) * hue, .3), on * (ball ? .6 : 1.));
  return Material(c * .8, 0., .22, cream * .2 + on * max(hue - .4, 0.) * .08, .7, 1.);
}
`),
  },
});
