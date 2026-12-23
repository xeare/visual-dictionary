import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Additive blending',
  summary: 'Overlapping glows get brighter',
  meaning:
    'Where glowing things overlap, their light adds up, so the middle turns brighter and closer to white. Ordinary see-through layers just cover each other, like colored paper.',
  ask: 'Use additive blending for fire, sparks and magic, so overlapping parts add up and get brighter. Keep ordinary transparency for smoke and anything dark, because additive cannot show dark colors.',
  right: ['Overlaps are brighter than each part alone', 'It looks like light, not paint'],
  wrong: [
    'Overlaps that look like stacked paper',
    'Smoke that vanishes or glows',
    'So many layers that everything turns white',
  ],
  searches:
    'glow overlap brighter add blend mode light transparent flames magic look flat cutouts paper stacked washed out black box around sprite screen',
  confusedWith: ['bloom', 'emissive', 'particles'],
  order: 66,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  // A dark brick wall, so it is plain that light lands on it
  vec2 q = p * vec2(3.2, 6.4);
  q.x += .5 * mod(floor(q.y), 2.);
  vec2 cell = floor(q), in_ = abs(fract(q) - .5);
  float brick = smoothstep(.485, .455, in_.x) * smoothstep(.47, .42, in_.y);
  vec3 wall = mix(vec3(.006, .009, .03), vec3(.016, .024, .075) * (.75 + .5 * hash(cell)), brick);
  vec3 c = wall;
  for (int i = 0; i < 3; i++) {
    float a = float(i) * 2.0944 + PI / 2. + .1 * sin(time * 1.2);
    vec2 at = vec2(cos(a), sin(a)) * (.36 + .03 * sin(time * 1.6 + float(i) * 2.)) + vec2(0., -.07);
    float glow = smoothstep(.56, .5, length(p - at)) * (.86 + .14 * smoothstep(.56, 0., length(p - at)));
    vec3 light = vec3(.56, .245, .1);
    c = mix(mix(c, light * (1. - .13 * float(i)), glow * .92), c + light * glow * (.82 + .18 * brick), on);
  }
  return c;
}
`,
  },
});
