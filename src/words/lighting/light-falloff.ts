import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Light falloff',
  summary: 'Light fades with distance',
  meaning:
    'A lamp is strongest up close and gets weaker the farther its light travels. Twice as far away means only a quarter of the light. It tells you where the lamp is.',
  ask: 'Give each lamp natural falloff: brightness drops with the square of the distance, so twice as far gets a quarter of the light. Do not cut it off at a hard circle.',
  right: ['Each pillar farther away is clearly darker', 'The fade never shows an edge'],
  wrong: ['The far wall as bright as the near one', 'Light that stops at a hard circle'],
  searches:
    'attenuation decay inverse square lamp range radius fades far away light too even everywhere distance dimmer gradient',
  confusedWith: ['point-light', 'distance-fog', 'pools-of-light', 'spot-light'],
  order: 145,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float pillar(vec3 p) {
  float a = atan(p.z, p.x);
  float d = length(p.xz) - .26 + .025 * abs(sin(a * 7.));
  d = min(d, box(p - vec3(0., .1, 0.), vec3(.36, .1, .36), .03));
  return max(min(d, box(p - vec3(0., 2.9, 0.), vec3(.36, .12, .36), .03)), p.y - 3.02);
}
float map(vec3 p) {
  vec3 q = p - vec3(-1.02, 0., 0.);
  q.x -= 1.02 * clamp(floor(q.x / 1.02 + .5), 0., 3.);
  float d = min(pillar(q) * .85, box(p - vec3(0., 3.3, 0.), vec3(9., .3, .5), .02));
  return min(min(min(d, p.y), p.z + 1.1), capsule(p, vec3(-1.64, 0., .55), vec3(-1.64, 1.45, .55), .04));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(.1, 1.9, 7.6), way = ray(p, from, vec3(0., 1.42, 0.), 3.9), lamp = vec3(-1.64, 1.62, .55);
  float t = march(from, way, 30.);
  if (t < 0.) return vec3(0.);
  vec3 at = from + way * t, n = normalAt(at), to = lamp - at, color = vec3(.75, .72, .68);
  float far = length(to), d = length(cross(way, lamp - from));
  to /= far;
  if (at.y < .01) color = vec3(.3, .34, .5) * (mod(floor(at.x * 1.3) + floor(at.z * 1.3), 2.) * .25 + .75);
  else if (at.z < -1.05) color = vec3(.26, .32, .62);
  float open = occlusion(at, n), seen = 1., go = .03;
  for (int i = zero; i < 40; i++) {
    float gap = map(at + n * .012 + to * go);
    if (at.x < -1.45 && at.y < 1.6) gap = 9.;
    seen = min(seen, .5 + .5 * gap / (.05 * go));
    go += clamp(gap, .02, .3);
    if (seen < 0. || go > far - .2) break;
  }
  seen = smoothstep(0., 1., seen);
  float strength = mix(1., 1.05 / (.04 + far * far), on);
  vec3 c = color * vec3(1.25, 1., .72) * (.25 + .75 * max(dot(n, to), 0.)) * strength * mix(mix(.3, .1, on), 1., seen) + color * vec3(.006, .007, .016) * open;
  c = mix(c, vec3(4., 3.2, 2.), smoothstep(.19, .17, d));
  return c + vec3(1., .65, .3) * .012 / (.02 + d * d);
}
`,
  },
});
