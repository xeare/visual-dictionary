import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Caustics',
  summary: 'Dancing light lines from water',
  meaning:
    'Curved water or glass focuses light into bright, moving lines on whatever is below, like on the floor of a swimming pool.',
  ask: 'Add caustics: project a slowly moving web of bright, thin light lines onto surfaces under or near the water, fading with depth.',
  right: ['Thin bright lines that join and split', 'Only where light passed through water or glass'],
  wrong: ['A blurry cloud pattern', 'Lines that slide without changing shape'],
  searches:
    'swimming pool floor light pattern underwater ripples light glass shimmer dancing web water light sea bottom',
  confusedWith: ['water-reflections', 'ripples', 'underwater-fog'],
  order: 270,
  picture: {
    kind: 'painted',
    still: 1.2,
    glsl: /* glsl */ `
float web(vec2 p) {
  // Points that wander; the brightest lines are where two are equally near
  float sum = 0.;
  for (int k = 0; k < 2; k++) {
    vec2 q = p * (1. + .45 * float(k)) + float(k) * 5.3 + .22 * vec2(sin(p.y * 3. + time), cos(p.x * 3. + time * .8));
    vec2 cell = floor(q), f = fract(q);
    float a = 9., b = 9.;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(i, j), r = vec2(hash(cell + g), hash(cell + g + 4.4));
      float d = length(g + .5 + .42 * sin(time * .9 + 6.28 * r) - f);
      if (d < a) { b = a; a = d; } else b = min(b, d);
    }
    sum += pow(1. - smoothstep(0., .34, b - a), 3.) * (k == 0 ? 1. : .7);
  }
  return sum;
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 2.7, 2.6), way = ray(p, from, vec3(0., 0., -1.1), 1.7);
  float ground = -from.y / min(way.y, -.001), back = (-3.4 - from.z) / way.z, t = min(ground, back);
  vec3 at = from + way * t;
  bool wall = back < ground;
  vec2 uv = wall ? at.xy : at.xz;
  vec2 f = abs(fract(uv * 2.) - .5);
  vec3 c = mix(vec3(.2, .68, .74), vec3(.14, .58, .68), hash(floor(uv * 2.)));
  c = mix(c, vec3(.75, .93, .93), smoothstep(.455, .48, max(f.x, f.y)));
  if (abs(at.x) < .26 && !wall) c = mix(c, vec3(.02, .1, .3), .85);
  float light = web(uv * 1.55 + 3.);
  c *= mix(.72, .5 + 1.35 * light * exp(-.18 * max(t - 2.6, 0.)), on);
  return mix(c, vec3(.03, .32, .42), smoothstep(2.5, 9., t) * .75);
}
`,
  },
});
