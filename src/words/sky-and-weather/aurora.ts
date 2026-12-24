import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Aurora',
  summary: 'Glowing curtains in the night sky',
  meaning:
    'Ribbons of green and violet light hang in a polar night sky like curtains. They have a sharp lower edge, fade upward in thin rays, and drift slowly.',
  ask: 'Add an aurora: a few long, folded curtains of light with a bright green lower edge, thin vertical rays fading to violet at the top, drifting slowly over a dark starry sky.',
  right: ['Sharp and bright below, fading upward', 'Folds move slowly, like cloth in water'],
  wrong: [
    'Green fog spread over the whole sky',
    'Flat stripes with hard edges on both sides',
    'Fast flickering',
  ],
  searches:
    'northern lights borealis green sky arctic polar night ribbons magic sky winter iceland neon curtain skyrim solar',
  confusedWith: ['starry-sky', 'aura', 'god-rays'],
  order: 52,
  picture: {
    kind: 'painted',
    still: 3,
    glsl: /* glsl */ `
vec3 sky(vec2 p) {
  vec3 c = mix(vec3(.02, .055, .1), vec3(.004, .01, .035), smoothstep(-.3, .9, p.y));
  vec2 g = p * 26., cell = floor(g);
  float r = hash(cell);
  c += vec3(.7, .8, 1.) * step(.86, r) * smoothstep(.1, .0, length(fract(g) - .3 - .4 * hash(cell + 3.))) * r;
  if (on < .5) return c;
  for (int i = 0; i < 4; i++) {
    float f = float(i), x = p.x * (1. - f * .12);
    float fold = sin(x * 2.1 + f * 2.2 + time * .16) * .17 + sin(x * 4.7 - time * .22 + f * 4.) * .06 + sin(x * 11. + time * .3 + f) * .014;
    float low = -.06 + f * .2 + fold - x * .1, up = p.y - low;
    float rays = .45 + .55 * noise(vec2(x * 13. + fold * 24. + time * .25, f * 9.)) + .35 * noise(vec2(x * 46. + fold * 60., f * 5. + time * .3));
    float tall = .26 + .26 * noise(vec2(x * 3. + time * .1, f * 3. + 2.));
    float light = smoothstep(-.012, .035, up) * exp(-max(up, 0.) / tall * 2.1) * rays;
    light *= .35 + .75 * noise(vec2(x * 1.4 - time * .06, f * 7.));
    vec3 tint = mix(vec3(.06, 1., .42), vec3(.45, .12, .95), smoothstep(.05, .62, up / tall * .5));
    c += tint * light * (1.25 - f * .2);
  }
  return c;
}
vec3 picture(vec2 p) {
  float lake = -.52;
  vec2 q = p;
  bool water = p.y < lake;
  if (water) { q.y = 2. * lake - p.y; q.x += (noise(vec2(p.x * 9., p.y * 60. + time)) - .5) * .05 * (lake - p.y) * 4.; }
  vec3 c = sky(q);
  float ridge = -.36 + .34 * fbm(vec2(q.x * 1.6 + 2., 3.)) + .09 * abs(fract(q.x * 1.9 + .2) - .5);
  if (q.y < ridge) {
    float snow = smoothstep(.02, -.05, q.y - ridge + .13 * fbm(q * 9.));
    c = mix(vec3(.09, .15, .22), vec3(.012, .022, .04), snow) + on * vec3(.0, .05, .025) * (1. - snow);
  }
  // Pines on the shore
  float trees = lake;
  for (int i = 0; i < 14; i++) {
    float f = float(i), x = -1.5 + f * .23 + .1 * hash(vec2(f, 4.)), tall = (.09 + .15 * hash(vec2(f, 2.))) * step(.2, abs(x + .1));
    vec2 t = q - vec2(x, lake);
    if (t.y < tall && abs(t.x) < (tall - t.y) * .26 * (.55 + .65 * fract(-t.y * 22.))) c = vec3(.003, .008, .012);
  }
  return water ? c * .62 : c;
}
`,
  },
});
