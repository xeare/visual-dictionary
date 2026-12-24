import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Aerial perspective',
  summary: 'Far things turn pale and blue',
  meaning:
    'Air between you and distant things scatters blue light, so mountains get paler, bluer and lower in contrast the farther away they are. It gives a landscape its depth.',
  ask: 'Add aerial perspective: shift distant terrain toward the pale blue of the sky and lower its contrast with distance, gradually, over kilometers.',
  right: ['Each ridge is paler than the one in front', 'Distant darks turn blue, not gray'],
  wrong: ['A wall of flat gray (that is distance fog)', 'Far mountains as crisp and dark as near ones'],
  searches:
    'mountains distance blue haze faded depth landscape far away hills atmosphere atmospheric perspective layers open world',
  confusedWith: ['distance-fog', 'height-fog', 'depth-layering', 'sea-of-clouds', 'vantage-point'],
  order: 10,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.62, .76, .86), vec3(.16, .38, .72), smoothstep(-.1, 1., p.y));
  for (int i = 0; i < 7; i++) {
    float f = float(i), size = 1.1 + f * .12, base = .34 - .185 * f;
    float ridge = base + (.42 - .025 * f) * (fbm(vec2(p.x * size + f * 11.3, f * 3.1)) - .5) + (i < 4 ? .16 * (.5 - abs(fract(p.x * .6 + f * .37) - .5)) : 0.);
    float slope = fbm(vec2(p.x * 5. + f * 4., p.y * 7. + p.x * 3.));
    vec3 rock = mix(vec3(.05, .075, .035), vec3(.17, .17, .1), slope);
    if (i < 4) rock = mix(rock, vec3(.6, .62, .62), smoothstep(.19, .3, p.y - base + .2 * slope));
    rock *= mix(1.7, .55, smoothstep(0., .26, ridge - p.y));
    float far = 1. - (f + .4) / 7.;
    vec3 aired = mix(rock, vec3(.4, .6, .8), pow(far, 1.15) * .97);
    c = mix(c, mix(rock, aired, on), smoothstep(.004, -.004, p.y - ridge));
  }
  // Pines up front
  for (int i = 0; i < 11; i++) {
    float f = float(i), x = -1.4 + f * .28 + .1 * hash(vec2(f, 1.)), tall = .3 + .26 * hash(vec2(f, 2.));
    vec2 q = p - vec2(x, -1.);
    float d = abs(q.x) - (tall - q.y) * .24 * (.62 + .55 * fract(-q.y * 13.));
    c = mix(c, vec3(.012, .03, .018), step(max(d, -q.y), 0.));
  }
  return c;
}
`,
  },
});
