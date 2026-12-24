import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Smooth shading',
  summary: 'Facets hidden, same shape',
  meaning:
    'Light is blended across neighboring faces so a shape made of flat pieces looks round. The outline still shows the real corners.',
  ask: 'Use smooth shading on the round parts: blend the light across neighboring faces so facets disappear, and keep edges that should be hard as hard.',
  right: ['No visible facets on round parts', 'The outline can still show corners'],
  wrong: ['Every triangle visible (that is flat shading)', 'Strange dark smears on flat boxes'],
  searches:
    'facets visible triangles polygons faceted round sphere normals weighted normals smoothing groups autosmooth shade smooth',
  confusedWith: ['flat-shading', 'bevel', 'low-poly', 'inverted-normals'],
  order: 20,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
const vec2 faces = vec2(16., 9.);
vec3 facet(vec3 n) {
  float down = acos(clamp(n.y, -1., 1.)) / PI * faces.y, around = atan(n.z, n.x) / (2. * PI) * faces.x;
  float a = (floor(down) + .5) / faces.y * PI, b = (floor(around) + .5) / faces.x * 2. * PI;
  return vec3(sin(a) * cos(b), cos(a), sin(a) * sin(b));
}
float ball(vec3 p) {
  vec3 q = p - vec3(0., .95, 0.);
  q.xy *= turn(.35);
  return (dot(q, facet(normalize(q))) - .93) * .8;
}
float map(vec3 p) { return min(ball(p), p.y); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.9, 5.4), way = ray(p, from, vec3(0., .85, 0.), 4.), light = normalize(vec3(-.55, .8, .6));
  float t = march(from, way, 14.);
  vec3 floor_ = vec3(.22, .2, .36);
  if (t < 0.) return floor_;
  vec3 at = from + way * t;
  if (at.y < ball(at)) return floor_ * (.4 + .6 * shadow(at, light, .15)) * mix(.5, 1., occlusion(at, vec3(0., 1., 0.)));
  vec3 q = at - vec3(0., .95, 0.);
  q.xy *= turn(.35);
  vec3 n = normalize(q);
  if (on < .5) n = facet(n);
  n.xy *= turn(-.35);
  return shine(n, way, light, vec3(.1, .62, .5), 0., .38) + vec3(.1, .62, .5) * (.2 + .16 * n.y);
}
`,
  },
});
