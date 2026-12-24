import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Starry sky',
  summary: 'Uneven stars and a milky band',
  meaning:
    'A believable night sky has a few bright stars, many faint ones in clusters, slight color differences and a soft band of haze across it.',
  ask: 'Make a starry sky: many faint stars and few bright ones, unevenly clustered, with slight color differences, a soft Milky Way band, and gentle twinkling.',
  right: ['Clusters and empty areas', 'Only a few stars are really bright'],
  wrong: ['Evenly spaced dots of the same size', 'Stars showing in front of the moon or clouds'],
  searches:
    'stars night sky milky way galaxy space twinkle constellation nebula empty black sky cosmos camping',
  confusedWith: ['moonlight', 'particles', 'aurora'],
  order: 50,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 stars(vec2 p, float size, float amount, float seed) {
  vec2 q = p * size, cell = floor(q), f = fract(q) - .5;
  float r = hash(cell + seed);
  if (r > amount) return vec3(0.);
  vec2 at = (vec2(hash(cell + seed + 3.), hash(cell + seed + 8.)) - .5) * .8;
  float k = hash(cell + seed + 5.), glow = .16 * k * k * k + .028, twinkle = .75 + .25 * sin(time * (2. + 5. * k) + r * 90.);
  vec3 tint = mix(vec3(1., .72, .5), vec3(.6, .76, 1.), hash(cell + seed + 6.));
  float d = length(f - at);
  return mix(tint, vec3(1.), .4) * (smoothstep(glow, glow * .3, d) * (.4 + 1.6 * k * k) + .1 * k * k * k * k * exp(-d * 9.)) * twinkle;
}
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.035, .06, .13), vec3(.006, .01, .035), smoothstep(-.7, .9, p.y));
  if (on > .5) {
    vec2 q = p * turn(.75);
    float band = exp(-pow((q.y + .1 + .12 * sin(q.x * 1.4)) * 2.7, 2.)), dust = fbm(q * vec2(2., 4.2) + 3.), fine = fbm(q * 9.);
    float milk = band * (.35 + 1.1 * smoothstep(.3, .75, fine)) * smoothstep(.72, .4, dust + .25 * exp(-pow((q.y + .1) * 9., 2.)));
    c += mix(vec3(.12, .15, .32), vec3(.42, .27, .26), smoothstep(.3, .9, band * fine * 1.7)) * milk * .95;
    float crowd = .25 + .75 * band;
    c += stars(p, 62., .16 + .55 * crowd * crowd, 1.) * .6 + stars(p + 5., 34., .1 + .25 * crowd, 2.) * .9 + stars(p + 9., 9., .22, 3.) * 1.5;
  }
  float hill = -.55 + .16 * noise(vec2(p.x * 1.7 + 4., 1.));
  for (int i = 0; i < 12; i++) {
    float f = float(i), x = -1.45 + f * .27 + .12 * hash(vec2(f, 7.)), tall = .22 + .25 * hash(vec2(f, 2.));
    vec2 q = p - vec2(x, hill - .1);
    hill = max(hill, abs(q.x) < (tall - q.y) * .22 * (.6 + .6 * fract(-q.y * 15.)) && q.y < tall ? p.y + .01 : hill);
  }
  // A tent, lit from inside
  vec2 q = p - vec2(.45, -.6);
  if (p.y < hill) c = vec3(.004, .007, .012);
  float tent = max(dot(vec2(abs(q.x), q.y), normalize(vec2(1.1, 1.))) - .16, -q.y);
  if (tent < 0.) c = mix(vec3(1.5, .7, .18), vec3(.6, .18, .04), smoothstep(0., .2, length(q - vec2(0., .04)))) * (abs(q.x) < .006 ? .4 : 1.);
  return c;
}
`,
  },
});
