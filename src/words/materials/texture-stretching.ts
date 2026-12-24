import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Texture stretching',
  summary: 'Pattern smeared into streaks on slopes',
  meaning:
    'A flat picture laid over a shape from above gets pulled into long streaks wherever the surface is steep, such as cliffs. It is a flaw. Laying the picture on from three sides, called triplanar mapping, fixes it.',
  ask: 'Fix the texture stretching on steep surfaces: use triplanar mapping so the pattern keeps the same size on tops, sides and slopes. The "with" picture shows the problem.',
  right: ['Pattern is the same size on the top and on the sides', 'No long streaks running down cliffs'],
  wrong: ['Streaks down every steep side', 'The same patch repeating everywhere (that is tiling)'],
  searches:
    'stretched smeared streaky cliff terrain mountain side warped uv distorted triplanar pulled texture lines down steep slope hill',
  confusedWith: [
    'tiling',
    'material-blending',
    'parallax',
    'texture-bleeding',
    'triplanar-mapping',
    'texel-density',
  ],
  order: 181,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float map(vec3 p) {
  float low = box(p - vec3(0., .1, 0.), vec3(1.25, .55, 1.05), .16);
  float high = box(p - vec3(.28, .95, -.2), vec3(.62, .55, .55), .14);
  return blend(blend(low, high, .12), p.y + .3, .2) * .9;
}
vec3 stones(vec2 p) {
  p *= 5.2;
  vec2 cell = floor(p), near_ = vec2(0.);
  float best = 9., second = 9.;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
    vec2 c = cell + vec2(x, y);
    float d = length(c + .2 + .6 * vec2(hash(c), hash(c + 17.)) - p);
    if (d < best) { second = best; best = d; near_ = c; } else second = min(second, d);
  }
  vec3 stone = mix(vec3(.75, .4, .22), vec3(.95, .74, .46), hash(near_ + 5.));
  return mix(vec3(.16, .07, .05), stone, smoothstep(.04, .16, second - best));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(-3.3, 2.9, 4.6), way = ray(p, from, vec3(.05, .5, 0.), 3.7), light = normalize(vec3(-.3, .75, .75));
  float t = march(from, way, 40.);
  if (t < 0.) return day(way);
  vec3 at = from + way * t, n = normalAt(at), side = pow(abs(n), vec3(8.));
  side /= side.x + side.y + side.z;
  vec3 above = stones(at.xz);
  vec3 c = mix(stones(at.zy) * side.x + above * side.y + stones(at.xy) * side.z, above, on);
  c *= vec3(1.1, 1.02, .9) * max(dot(n, light), 0.) * shadow(at + n * .01, light, .1) + vec3(.3, .36, .46) * occlusion(at, n);
  return mix(c, vec3(.62, .78, .92), smoothstep(8., 20., t));
}
`,
  },
});
