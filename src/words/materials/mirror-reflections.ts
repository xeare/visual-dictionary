import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Mirror reflections',
  summary: 'A clear upside-down copy',
  meaning:
    'A flat, polished surface shows a sharp copy of whatever stands on it. Common on still water, marble floors and bathroom mirrors.',
  ask: 'Add mirror reflections to the floor: show a sharp, upside-down copy of everything standing on it, lined up exactly where each thing touches the floor.',
  right: [
    'The copy touches the real thing at its base',
    "Everything visible is reflected, even at the screen's edge",
  ],
  wrong: [
    'Reflections that vanish near the edge of the screen',
    'Reflections that look smeared (that is glossy reflections)',
  ],
  searches:
    'mirror polished floor marble shiny floor still water planar reflection upside down copy lake bathroom',
  confusedWith: ['glossy-reflections', 'water-reflections', 'metallic', 'liquid-metal'],
  order: 120,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float thing;
float map(vec3 p) {
  vec3 q = p - vec3(-.85, .5, 0.);
  q.xz *= turn(.6);
  float cube = box(q, vec3(.5), .03), cone_ = cone(p - vec3(1., 0., .1), .5, 1.45), ball = length(p - vec3(.12, .36, .75)) - .36;
  float d = min(cube, min(cone_, ball));
  thing = d == cube ? 0. : d == cone_ ? 1. : 2.;
  return d;
}
vec3 look(vec3 from, vec3 way) {
  float t = march(from, way, 14.);
  if (t < 0.) return mix(vec3(.78, .84, .86), vec3(.35, .55, .66), smoothstep(0., .5, way.y));
  vec3 at = from + way * t, n = normalAt(at), light = normalize(vec3(-.5, .9, .6));
  map(at);
  vec3 color = thing < .5 ? vec3(.85, .12, .07) : thing < 1.5 ? vec3(.98, .6, .05) : vec3(.05, .25, .75);
  return color * (.34 + .75 * max(dot(n, light), 0.)) * mix(.55, 1., smoothstep(0., .5, at.y));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.2, 5.4), way = ray(p, from, vec3(0., .28, 0.), 3.6);
  float ground = -from.y / way.y;
  if (march(from, way, 14.) > 0. || ground < 0. || ground > 26.) return look(from, way);
  vec3 at = from + way * ground;
  vec2 tile = abs(fract(at.xz * .9 + .5) - .5);
  vec3 c = vec3(.34, .37, .4) * (.96 - .2 * step(.485, max(tile.x, tile.y)));
  c *= mix(.45, 1., shadow(at, normalize(vec3(-.5, .9, .6)), .2));
  return mix(c, look(at + vec3(0., .002, 0.), reflect(way, vec3(0., 1., 0.))) * .82 + c * .16, on);
}
`,
  },
});
