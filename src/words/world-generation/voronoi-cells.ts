import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Voronoi cells',
  summary: 'Space split by the nearest dot',
  meaning:
    "Scatter some dots, then give every spot to the dot nearest to it. The result is a patchwork of irregular cells, like a giraffe's coat, dried mud or a map of kingdoms.",
  ask: 'Use Voronoi cells: scatter points, assign every position to its nearest point, and use the cells or their borders for regions, cracks or stones. Keep the points evenly spread.',
  right: ['Straight borders halfway between two dots', 'Cells vary in shape but stay similar in size'],
  wrong: ['A regular grid of squares', 'Curved or overlapping borders'],
  searches:
    'worley cellular noise giraffe pattern cracked regions map territories stained patchwork irregular polygons nearest point',
  confusedWith: ['crackle-glaze', 'mosaic', 'poisson-disk-scattering', 'coral', 'honeycomb'],
  order: 30,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 paint(float k) { return .16 + .62 * pow(.5 + .5 * cos(6.283 * (k + vec3(0., .36, .62))), vec3(1.6)); }
vec3 picture(vec2 p) {
  vec2 q = p * 2.3 + 20.5, cell = floor(q), id = vec2(0.), way = vec2(9.);
  float edge = 9.;
  for (int k = 0; k < 2; k++) for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 g = cell + vec2(i, j);
    vec2 v = g + .5 + (on > .5 ? .86 : 0.) * (vec2(hash(g), hash(g + 31.)) - .5) - q;
    if (k == 0) { if (dot(v, v) < dot(way, way)) { way = v; id = g; } }
    else if (dot(v - way, v - way) > .001) edge = min(edge, dot(.5 * (way + v), normalize(v - way)));
  }
  vec3 c = paint(hash(id + 7.)) ;
  c = mix(vec3(.01, .01, .03), c, smoothstep(.025, .045, edge));
  return mix(vec3(.01, .01, .03), mix(vec3(1.), c, smoothstep(.06, .075, length(way))), smoothstep(.085, .1, length(way)) + step(length(way), .07));
}
`,
  },
});
