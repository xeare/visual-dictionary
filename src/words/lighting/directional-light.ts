import { defineWord } from '../../dictionary/word';
import { pawn } from '../../pictures/shapes';

export default defineWord({
  name: 'Directional light',
  summary: 'Sunlight: all shadows point one way',
  meaning:
    'Light that arrives from one direction with the same strength everywhere, like the sun. All shadows are parallel, no matter where things stand.',
  ask: 'Add one directional light as the sun: the same angle and strength everywhere, casting parallel shadows from every object.',
  right: ['All shadows are parallel', 'Near and far objects are equally bright'],
  wrong: ['Shadows fanning out from a point (that is a point light)', 'Two suns with crossing shadows'],
  searches: 'sun sunlight outdoor parallel shadows key light daylight flat no shadows main light',
  confusedWith: ['point-light', 'spot-light', 'golden-hour'],
  order: 130,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
${pawn}
float map(vec3 p) {
  vec2 cell = clamp(floor(p.xz / 1.5 + .5), vec2(-2., -2.), vec2(2., 1.));
  return min(p.y, pawn(vec3(p.x - cell.x * 1.5, p.y, p.z - cell.y * 1.5) * 1.15) / 1.15);
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 4.6, 6.2), way = ray(p, from, vec3(0., .1, -.25), 2.5), light = normalize(vec3(-.85, .8, .35));
  float t = march(from, way, 30.);
  if (t < 0.) t = -from.y / way.y;
  vec3 at = from + way * t, n = at.y < .02 ? vec3(0., 1., 0.) : normalAt(at);
  vec3 color = at.y < .02 ? vec3(.82, .62, .36) : vec3(.12, .3, .62);
  float open = occlusion(at, n);
  vec3 c = color * vec3(.42, .46, .55) * (.8 + .2 * n.y) * mix(.7, 1., open);
  return c + on * color * vec3(1.1, .95, .7) * max(dot(n, light), 0.) * shadow(at + n * .01, light, .02);
}
`,
  },
});
