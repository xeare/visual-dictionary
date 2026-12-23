import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Glossy reflections',
  summary: 'Reflections that blur with distance',
  meaning:
    'On a slightly rough floor, reflections are sharp where something touches it and get blurrier farther away. Most real floors look like this.',
  ask: 'Use glossy reflections: keep them sharp where objects touch the floor and blur them more the farther the reflected part is.',
  right: ['Sharp at the base, soft higher up', 'Streaks run toward the camera'],
  wrong: ['A perfect mirror copy (that is mirror reflections)', 'The same blur everywhere'],
  searches:
    'blurry reflection wet floor wood floor soft satin polished hallway hospital linoleum smeared rough reflections',
  confusedWith: ['mirror-reflections', 'roughness', 'wetness'],
  order: 130,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float thing;
float map(vec3 p) {
  float d = 1e3;
  for (int i = 0; i < 5; i++) {
    float x = (float(i) - 2.) * .74;
    float one = box(p - vec3(x, .8, -.25 * abs(float(i) - 2.)), vec3(.16, .8, .16), .02);
    if (one < d) { d = one; thing = float(i); }
  }
  return d;
}
vec3 look(vec3 from, vec3 way) {
  float t = march(from, way, 14.);
  if (t < 0.) return vec3(.03, .035, .06);
  vec3 at = from + way * t;
  map(at);
  vec3 color = .5 + .5 * cos(2. * PI * (thing * .17 + vec3(.0, .36, .62)));
  return color * color * mix(.8, 1.5, step(.25, fract(at.y * 2.5)));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.15, 5.4), way = ray(p, from, vec3(0., .3, 0.), 3.4);
  float ground = -from.y / way.y;
  if (march(from, way, 14.) > 0. || ground < 0. || ground > 16.) return look(from, way);
  vec3 at = from + way * ground, sum = vec3(0.);
  const int rays = 22;
  for (int i = zero; i < rays; i++) {
    vec2 r = vec2(hash(p * 311. + float(i)), hash(p * 173. + float(i) * 1.7)) - .5;
    vec3 n = normalize(vec3(r.x * .1 * on, 1., r.y * .34 * on));
    sum += look(at + vec3(0., .002, 0.), reflect(way, n));
  }
  return vec3(.02, .022, .03) + sum / float(rays) * .72;
}
`,
  },
});
