import { defineWord } from '../../dictionary/word';
import { pawn } from '../../pictures/shapes';

export default defineWord({
  name: 'Point light',
  summary: 'A bulb shining in all directions',
  meaning:
    'Light from one spot that spreads every way and fades with distance, like a bulb or a torch. Shadows fan out around it.',
  ask: 'Add a point light: shine in every direction from one spot, fading with distance, so shadows fan out away from it.',
  right: ['Shadows spread out in a circle', 'Brightest close by, dark far away'],
  wrong: ['Parallel shadows (that is directional light)', 'Lighting the whole level equally'],
  searches: 'bulb lamp torch candle campfire lantern glow radius falloff all directions omni dungeon dark',
  confusedWith: ['spot-light', 'directional-light', 'practical-lights', 'light-falloff'],
  order: 140,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
${pawn}
float map(vec3 p) {
  float a = atan(p.z, p.x), part = 2. * PI / 7., k = floor(a / part + .5);
  vec3 q = p;
  q.xz *= turn(-k * part);
  return min(min(p.y, pawn((q - vec3(1.5, 0., 0.)) * 1.25) / 1.25 * .8), max(length(p.xz) - .035, p.y - .75));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 4.9, 5.2), way = ray(p, from, vec3(0., .05, .1), 2.6), bulb = vec3(0., .95, 0.);
  float t = march(from, way, 30.);
  vec3 at = from + way * t, n = normalAt(at), to = bulb - at;
  float far = length(to);
  to /= far;
  vec3 color = at.y < .01 ? vec3(.5, .36, .3) : vec3(.72, .7, .66);
  vec3 c = color * vec3(.02, .028, .055) * (.7 + .3 * n.y);
  c += on * color * vec3(3.2, 1.75, .7) * max(dot(n, to), 0.) / (.55 + far * far) * shadow(at + n * .01, to, .03);
  float d = length(cross(way, bulb - from));
  c = mix(c, mix(vec3(.05), vec3(4., 3., 1.5), on), smoothstep(.17, .15, d));
  return c + on * vec3(1., .5, .16) * .06 / (.02 + d * d) * .25;
}
`,
  },
});
