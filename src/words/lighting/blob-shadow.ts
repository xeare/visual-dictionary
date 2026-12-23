import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Blob shadow',
  summary: 'Simple round shadow straight below',
  meaning:
    'A soft dark circle drawn on the ground directly under a character, whatever the light does. In the air it shows which spot they are above and where they will land.',
  ask: 'Give the character a blob shadow: a soft dark circle on the ground directly below them, shrinking slightly as they rise. Do not attach it to the feet or tilt it with the light.',
  right: ['It stays on the ground during a jump', 'Always straight below the character'],
  wrong: [
    'The circle rises with the character',
    'A thin line where the feet touch (those are contact shadows)',
  ],
  searches:
    'circle under character drop shadow fake shadow round dark patch jump landing spot platformer mario 64 where will I land old game cheap',
  confusedWith: ['contact-shadows', 'ambient-occlusion', 'peter-panning'],
  order: 254,
  picture: {
    kind: 'painted',
    still: 0.62,
    frames: [0.1, 0.45, 0.85, 1.25, 1.6],
    glsl: /* glsl */ `
vec3 where() {
  float t = mod(time, 3.2), there = clamp((t - .3) / 1.1, 0., 1.), back = clamp((t - 1.9) / 1.1, 0., 1.);
  float hop = 4. * there * (1. - there) + 4. * back * (1. - back);
  return vec3(mix(-.95, .95, there - back), hop * 1.2, mix(.35, -.35, there - back));
}
float hero(vec3 p) {
  vec3 q = p - where();
  float d = box(q - vec3(0., .52, 0.), vec3(.38, .4, .32), .08);
  vec3 s = vec3(abs(q.x), q.yz);
  d = min(d, length((s - vec3(.2, .08, .08)) * vec3(1., 1.4, .8)) - .13);
  d = min(d, length(s - vec3(.47, .48, .05)) - .12);
  return blend(d, capsule(q, vec3(0., .92, 0.), vec3(.05, 1.12, 0.), .05), .05);
}
float map(vec3 p) {
  float d = box(p - vec3(0., -.35, 0.), vec3(1.95, .35, 1.25), .06);
  return min(d, hero(p) * .8);
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 3.6, 7.2), way = ray(p, from, vec3(0., .82, 0.), 4.2), light = normalize(vec3(-.4, .8, .6));
  float t = march(from, way, 20.);
  vec3 c = mix(vec3(.05, .28, .55), vec3(.12, .45, .7), p.y * .5 + .5);
  if (t < 0.) return c;
  vec3 at = from + way * t, n = normalAt(at), here = where();
  if (hero(at) * .8 < box(at - vec3(0., -.35, 0.), vec3(1.95, .35, 1.25), .06)) {
    vec3 q = at - here, color = q.y > .98 ? vec3(1., .3, .1) : vec3(.95, .6, .08);
    if (q.y < .2 && abs(q.x) > .06 && length(vec3(abs(q.x), q.yz) - vec3(.2, .08, .08)) < .2) color = vec3(.3, .32, .4);
    if (length((vec2(abs(q.x), q.y) - vec2(.15, .62)) * vec2(1., 1.)) < .075 && q.z > 0.) color = vec3(.03);
    return color * (.45 + .55 * max(dot(n, light), 0.));
  }
  vec3 top = mod(floor(at.x * 1.55 + .02) + floor(at.z * 1.6 + 8.), 2.) < .5 ? vec3(.32, .68, .13) : vec3(.42, .78, .19);
  c = n.y > .6 ? top : vec3(.5, .27, .12) * (.55 + .45 * n.z);
  float size = .5 - .07 * here.y;
  return c * mix(1., .16, on * smoothstep(size, size - .16, length(at.xz - here.xz)) * step(.6, n.y));
}
`,
  },
});
