import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Color temperature',
  summary: 'From warm orange to cool blue',
  meaning:
    'How orange or blue a white light is, measured in kelvin. Candles are about 2000, bulbs 2700, noon sun 5500 and open shade 8000. Higher means bluer.',
  ask: 'Set light colors by temperature: warm lamps around 2700 K, daylight around 5500 K, and shade or moonlight around 8000 K, so sources differ believably.',
  right: ['Lamps look warm next to daylight', 'Still reads as white light, not colored light'],
  wrong: ['Every light the same plain white', 'Strong orange or blue like party lights'],
  searches:
    'kelvin warm cool white balance orange blue light bulb daylight cozy cold hospital tint led temperature',
  confusedWith: [
    'color-grading',
    'golden-hour',
    'split-toning',
    'thermal-vision',
    'blue-hour',
    'hue-shifting',
  ],
  order: 30,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 tone(float i) { return mix(vec3(1., .95, .88), i < -.5 ? vec3(1.25, .62, .2) : i > .5 ? vec3(.5, .8, 1.5) : vec3(1., .95, .88), on); }
float map(vec3 p) {
  float cell = clamp(floor(p.x / 1.25 + .5), -1., 1.);
  vec3 q = p - vec3(cell * 1.25, 0., 0.);
  float d = min(p.y, p.z + .7);
  // A vase under each lamp
  float r = .2 + .13 * sin(q.y * 4.6 + .3) - .1 * smoothstep(.55, .85, q.y);
  d = min(d, max(abs(q.y - .45) - .45, length(q.xz) - r) * .6);
  vec3 s = q - vec3(0., 1.95, .1);
  d = min(d, max(abs(length(s.xz) - .1 - .3 * smoothstep(.16, -.12, s.y)) - .012, abs(s.y) - .13) * .6);
  return min(d, max(length(s.xz) - .01, -s.y));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.35, 6.4), way = ray(p, from, vec3(0., 1.12, 0.), 4.1);
  float t = march(from, way, 20.);
  vec3 at = from + way * max(t, 0.), n = normalAt(at), c = vec3(0.);
  float cell = clamp(floor(at.x / 1.25 + .5), -1., 1.);
  bool wall = at.z < -.68 || at.y < .01;
  vec3 color = at.y < .01 ? vec3(.5, .45, .42) : wall ? vec3(.55, .54, .53) : at.y > 1.75 ? vec3(.06) : vec3(.72, .7, .67);
  for (int i = -1; i <= 1; i++) {
    vec3 to = vec3(float(i) * 1.25, 1.88, .1) - at;
    float far = length(to);
    to /= far;
    float cone_ = smoothstep(.42, .72, to.y);
    c += color * tone(float(i)) * 1.35 * max(dot(n, to), 0.) * cone_ / (.35 + far * far * .6) * (wall ? shadow(at + n * .01, to, .12) : 1.);
  }
  c += color * .035;
  if (at.y > 1.8 && at.z > -.5) c = vec3(.02);
  for (int i = -1; i <= 1; i++) { float g = length(cross(way, vec3(float(i) * 1.25, 1.84, .1) - from)); c += tone(float(i)) * (smoothstep(.1, .08, g) * 3. + .16 * exp(-g * 6.)); }
  return c;
}
`,
  },
});
