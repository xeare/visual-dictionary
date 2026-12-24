import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Volumetric clouds',
  summary: 'Thick 3D clouds, not a picture',
  meaning:
    'Clouds built as real volumes of mist, with bright tops, dark undersides and depth. You can fly around or through them, unlike clouds painted on the sky.',
  ask: 'Use volumetric clouds: give them real thickness with sunlit tops, darker undersides and wispy edges, and let them drift slowly.',
  right: ['Bright on the sunny side, dark below', 'Shapes change as you move'],
  wrong: ['Flat clouds that look printed on the sky', 'Hard, solid edges like cotton balls'],
  searches:
    'clouds 3d fluffy sky fly through realistic puffy flight sim cumulus storm painted sky flat skybox',
  confusedWith: ['cloud-shadows', 'volumetric-fog', 'overcast-light', 'sea-of-clouds'],
  order: 40,
  picture: {
    kind: 'painted',
    still: 2,
    glsl: /* glsl */ `
float cloud(vec3 q) {
  q.x += time * .12;
  float base = fbm(q * vec3(.42, .5, .42) + 4.);
  float detail = fbm(q * 2.1 + 9.);
  float shape_ = base - .47 + .1 * (detail - .5) * 1.8;
  float flat_ = smoothstep(1.35, 1.75, q.y) * smoothstep(4.2, 2.1, q.y);
  return clamp(shape_ * 7. * flat_ - (1. - flat_) * .25, 0., 1.);
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., .55, 6.), way = ray(p, from, vec3(0., 2.35, -2.), 1.55), sun = normalize(vec3(-.62, .62, .25));
  vec3 sky = mix(vec3(.55, .78, .95), vec3(.06, .22, .62), smoothstep(-.02, .75, way.y));
  float hill = .02 + .05 * noise(vec2(way.x * 4., 2.));
  vec3 land = mix(vec3(.07, .17, .07), vec3(.16, .3, .11), noise(vec2(way.x * 22., way.y * 90.)));
  if (on < .5) {
    // The painted version: the same sky, flat
    vec2 at = way.xz / max(way.y + .12, .08);
    float flat2 = smoothstep(.5, .62, fbm(at * 1.15 + vec2(time * .03, 4.)));
    sky = mix(sky, vec3(.95), flat2 * .82 * smoothstep(.02, .16, way.y));
    return mix(land, sky, smoothstep(-.003, .003, way.y - hill));
  }
  float clear = 1.;
  vec3 light = vec3(0.);
  float start = max((1.3 - from.y) / max(way.y, .02), 1.);
  const int steps = 64;
  float len = .15;
  for (int i = zero; i < steps; i++) {
    float t = start + (float(i) + hash(p * 91.)) * len * (1. + float(i) * .012);
    if (t > 22. || clear < .02) break;
    vec3 q = from + way * t;
    float thick = cloud(q);
    if (thick < .01) continue;
    float above = 0.;
    for (int k = 1; k < 5; k++) above += cloud(q + sun * float(k) * .2) * .2;
    vec3 lit = vec3(1.3, 1.22, 1.08) * (exp(-above * 3.4) * 1.05 + .06) + vec3(.2, .28, .42) * (.5 + .5 * smoothstep(1.3, 3.2, q.y));
    float stop = 1. - exp(-thick * len * 6.);
    light += clear * stop * lit;
    clear *= 1. - stop;
  }
  vec3 c = sky * clear + light;
  return mix(land, c, smoothstep(-.003, .003, way.y - hill));
}
`,
  },
});
