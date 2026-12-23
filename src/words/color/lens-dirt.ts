import { defineWord } from '../../dictionary/word';

/** A low sun with a glow around it. Dirt on the glass only shows where that glow passes through it. */
const sunGlow = (glass: string) => /* glsl */ `
float dirt(vec2 p) {
  float sum = 0.;
  // Soft smudges, where something greasy touched the glass
  for (int i = 0; i < 9; i++) {
    float k = float(i), a = k * 2.4 + .5, away = .13 + .052 * k;
    vec2 q = p - away * vec2(cos(a), sin(a));
    q *= mat2(cos(k), -sin(k), sin(k), cos(k));
    float r = .075 + .07 * hash(vec2(k, 3.));
    float d = length(q * vec2(.7, 1.25)) + .05 * (noise(q * 14. + k * 9.) - .5);
    sum += smoothstep(r, 0., d) * (.35 + .5 * noise(q * 32. + k)) * .8;
  }
  // Dust: many small specks and a few larger ones, all slightly soft
  for (int layer = 0; layer < 2; layer++) {
    vec2 q = p * (layer == 0 ? 13. : 34.) + float(layer) * 7.7, cell = floor(q);
    for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
      vec2 k = cell + vec2(i, j);
      if (hash(k + 1.7) < .8) continue;
      vec2 o = q - k - .2 - .6 * vec2(hash(k), hash(k + 9.));
      float r = .1 + .2 * hash(k + 5.1), d = length(o) + .5 * r * (noise(o * 9. + k * 3.) - .5);
      sum += smoothstep(r, r * .45, d) * (.3 + .7 * hash(k + 3.3));
    }
  }
  // A few hairline scratches, slightly bent, fading at both ends
  for (int i = 0; i < 6; i++) {
    float k = float(i), a = k * 1.9 + .3;
    vec2 q = p - (.12 + .045 * k) * vec2(cos(k * 2.1 + 2.), sin(k * 2.1 + 2.));
    q *= mat2(cos(a), -sin(a), sin(a), cos(a));
    float half_ = .08 + .1 * hash(vec2(k, 8.));
    sum += smoothstep(.0032, .0008, abs(q.y + q.x * q.x * 1.3)) * smoothstep(half_, half_ * .3, abs(q.x)) * .9;
  }
  return sum;
}
vec3 effect(vec2 uv) {
  float far = length(even(uv - vec2(.72, .68)));
  vec3 tone = vec3(1., .72, .42);
  vec3 c = scene(uv) + tone * (.2 * exp(-far * far * 5.) + .4 * exp(-far * 8.));
  c += tone * 1.1 * exp(-far * far * 9.) * (${glass});
  c = mix(c, vec3(1.3, 1.2, 1.), smoothstep(.075, .06, far));
  return screen(1. - exp(-c * 1.25));
}
`;

export default defineWord({
  name: 'Lens dirt',
  summary: 'Smudges light up near bright lights',
  meaning:
    'Dust spots and smears on the front of the camera, invisible until a bright light shines on them. They glow in the haze around the light and stay on screen when the view turns.',
  ask: 'Add lens dirt: a fixed layer of smudges and dust spots that lights up only inside the glow of bright lights. Keep it faint, and do not show it in dark areas.',
  right: [
    'Spots and smears only around the bright light',
    'They stay still on the screen as the camera turns',
  ],
  wrong: [
    'A row of shapes in line with the light (that is lens flare)',
    'Dirt on the objects themselves (that is grime)',
  ],
  searches:
    'dirty lens smudge dust spots camera glass smear fingerprints sun glare specks battlefield screen dirt circles',
  confusedWith: ['lens-flare', 'grime', 'bloom', 'bokeh'],
  order: 54,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: { effect: { glsl: sunGlow('dirt(even(uv - vec2(.72, .68)))') } },
    opposite: { effect: { glsl: sunGlow('0.') } },
    setting: {
      sky: [0x101d33, 0x6b3a2c],
      sunFrom: [4, 3, -6],
      sunColor: 0xffd9a0,
      sun: 2.6,
      ambient: 0.22,
      ground: 0.3,
    },
    camera: { from: [0.9, 1.05, 6.6], at: [0.55, 1.35, 0], height: 2.3, width: 2.9 },
  },
});
