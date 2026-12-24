import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Bevel',
  summary: 'Rounded edges that catch light',
  meaning:
    'Real edges are never perfectly sharp. A small bevel rounds them off so each one catches a thin bright line, which makes objects look solid instead of computer-made.',
  ask: 'Bevel the edges: round off every hard edge slightly so it catches a thin highlight, and keep the flat faces flat.',
  right: ['A thin bright line along each edge', 'Faces are still flat'],
  wrong: ['Razor-sharp edges with no highlight', 'Edges so round the shape looks inflated'],
  searches:
    'rounded corners soft edges chamfer sharp edges fake computer looking hard surface box blocky toy',
  confusedWith: ['smooth-shading', 'edge-wear', 'panel-lines'],
  order: 10,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float map(vec3 p) {
  float r = on * .085;
  vec3 q = p - vec3(-.3, .5, 0.);
  q.xz *= turn(.7);
  float d = box(q, vec3(.62, .5, .62), r);
  q = p - vec3(-.22, 1.28, .02);
  q.xz *= turn(.25);
  d = min(d, box(q, vec3(.36, .28, .36), r));
  q = p - vec3(1.02, .3, .45);
  q.xz *= turn(1.05);
  return min(min(d, box(q, vec3(.34, .3, .34), r)), p.y);
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 2.5, 5.2), way = ray(p, from, vec3(.08, .72, 0.), 3.7), light = normalize(vec3(-.5, .75, .6));
  float t = march(from, way, 14.);
  vec3 floor_ = vec3(.75, .6, .35);
  if (t < 0.) return floor_;
  vec3 at = from + way * t, n = normalAt(at);
  float seen = shadow(at + n * .01, light, .12), open = occlusion(at, n);
  if (at.y < .012) return floor_ * (.4 + .6 * seen) * mix(.5, 1., open);
  vec3 color = vec3(.75, .13, .06);
  vec3 c = color * (max(dot(n, light), 0.) * seen * .85 + .34 * (.6 + .4 * n.y) * open);
  c += shine(n, way, light, vec3(0.), 0., .28) * seen * .9;
  return c + vec3(1., .95, .85) * .5 * smoothstep(.86, 1., dot(n, normalize(light - way))) * seen + studio(reflect(way, n), .25) * .09;
}
`,
  },
});
