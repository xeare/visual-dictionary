import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Day for night',
  summary: 'Daylight turned blue to look night',
  meaning:
    'A sunny scene is made much darker and bluer so it passes for night. The sun becomes a moon, and its crisp shadows stay. Old westerns were filmed this way.',
  ask: 'Use a day-for-night grade: take the daylight scene, darken it about two stops, tint it blue, make the sky darkest and mute colors. Do not remove the crisp shadows.',
  right: ['Crisp shadows, but everything dark and blue', 'The sky darker than the ground'],
  wrong: [
    'A bright scene with only a blue tint',
    'A night lit by its own dim blue light (that is moonlight)',
  ],
  searches:
    'fake night blue filter dark daytime to nighttime western movie american night cheap night shot in day tint',
  confusedWith: ['moonlight', 'color-grading', 'color-temperature', 'day-night-cycle'],
  order: 22,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float saguaro(vec3 p, float size) {
  p /= size;
  float d = capsule(p, vec3(0.), vec3(0., 2.2, 0.), .25);
  d = min(d, blend(capsule(p, vec3(0., .95, 0.), vec3(-.68, 1., 0.), .15), capsule(p, vec3(-.7, 1., 0.), vec3(-.7, 1.75, 0.), .16), .1));
  d = min(d, blend(capsule(p, vec3(0., 1.25, 0.), vec3(.62, 1.3, 0.), .14), capsule(p, vec3(.64, 1.3, 0.), vec3(.64, 1.9, 0.), .15), .1));
  return d * size;
}
float cacti(vec3 p) { return min(saguaro(p - vec3(-.75, 0., 0.), 1.), saguaro(p - vec3(1.9, 0., -4.6), .95)); }
float rocks(vec3 p) {
  return min(length((p - vec3(.75, .1, .7)) * vec3(.8, 1.1, 1.)) - .32, length((p - vec3(1.25, .05, .5)) * vec3(.9, 1.1, 1.)) - .2) * .85;
}
float map(vec3 p) { return min(min(cacti(p), rocks(p)), p.y); }
vec3 desert(vec2 p) {
  vec3 from = vec3(0., 1.35, 6.2), way = ray(p, from, vec3(0., 1.3, 0.), 2.6), light = normalize(vec3(.75, .62, -.42));
  vec3 c = mix(vec3(.55, .78, .95), vec3(.08, .3, .78), smoothstep(-.05, .42, way.y));
  c = mix(c, vec3(3.), smoothstep(.125, .115, length(p - vec2(.72, .66))));
  // Mesas on the horizon
  float x = way.x / -way.z, mesa = .012;
  mesa = max(mesa, .155 - .5 * max(abs(x - .02) - .13, 0.) * 3.);
  mesa = max(mesa, .1 - .5 * max(abs(x + .42) - .1, 0.) * 3.);
  if (way.y < mesa) {
    c = mix(vec3(.8, .26, .1), vec3(.55, .15, .07), smoothstep(.35, .65, noise(vec2(x * 38., way.y * 9.))));
    c = mix(c, vec3(.75, .5, .4), .22);
  }
  float t = march(from, way, 60.);
  if (t < 0.) return c;
  vec3 at = from + way * t, n = normalAt(at);
  bool plant = cacti(at) < .02, rock = rocks(at) < .02;
  vec3 color = plant ? vec3(.12, .36, .09) : rock ? vec3(.5, .3, .19) : vec3(.86, .55, .27) * (.88 + .2 * noise(at.xz * 3.));
  if (plant) color *= .55 + .6 * abs(sin(atan(n.x, n.z) * 7.));
  float lit = max(dot(n, light), 0.) * shadow(at + n * .01, light, .015);
  vec3 lighted = color * (vec3(.2, .27, .36) * mix(.6, 1., n.y * .5 + .5) + vec3(1.5, 1.35, 1.1) * lit);
  return mix(lighted, vec3(.86, .6, .38), .8 * smoothstep(9., 55., t));
}
vec3 picture(vec2 p) {
  vec3 c = desert(p);
  // Two stops down, tungsten blue, muted, with the sky held back most
  vec3 night = mix(vec3(luma(c)), c, .3) * vec3(.1, .19, .44);
  night *= mix(1., .45, step(max(c.r * 1.05, 0.), c.b));
  if (luma(c) > 2.) night = vec3(.78, .86, .98);
  return mix(c, night, on);
}
`,
  },
});
