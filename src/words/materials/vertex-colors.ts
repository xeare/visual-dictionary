import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Vertex colors',
  summary: 'Color painted onto mesh corners',
  meaning:
    'A 3D surface is made of triangles. Here each corner stores one color and the triangles blend smoothly between their corners. It needs no texture image, so it suits simple, soft-looking worlds and old consoles.',
  ask: 'Use vertex colors: store one color on each corner of the mesh and let triangles blend between them, with no texture images. Paint grass, sand and snow this way, and darken corners in hollows.',
  right: ['Smooth color blends inside each triangle', 'No fine detail between corners'],
  wrong: [
    'One flat color per triangle (that is flat shading)',
    'Sharp painted detail (that needs a texture)',
  ],
  searches:
    'vertex paint painting mesh no texture gradient low poly n64 spyro terrain colored points corners triangles soft colors',
  confusedWith: ['flat-shading', 'low-poly', 'material-blending', 'wireframe', 'biome-blending'],
  order: 175,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
const float size = .62;
float corner(vec2 id) { return 1.9 * pow(noise(id * .43 + 2.3), 1.7) + .16 * hash(id) - .12; }
vec3 paint(vec2 id) {
  float h = corner(id);
  vec3 c = h < .4 ? vec3(.95, .66, .22) : h < .85 ? vec3(.14, .5, .1) : h < 1.3 ? vec3(.4, .2, .13) : vec3(.95, .95, 1.);
  return c * (.8 + .4 * hash(id + 9.));
}
// Corners of the triangle p is in, as weights; the third corner is on the side the triangle leans to.
vec3 weights(vec2 p, out vec2 id, out vec2 third) {
  vec2 f = fract(p / size);
  id = floor(p / size);
  third = f.x > f.y ? vec2(1., 0.) : vec2(0., 1.);
  return f.x > f.y ? vec3(1. - f.x, f.x - f.y, f.y) : vec3(1. - f.y, f.y - f.x, f.x);
}
float land(vec2 p) { vec2 id, t; vec3 w = weights(p, id, t); return dot(w, vec3(corner(id), corner(id + t), corner(id + 1.))); }
float map(vec3 p) { return (p.y - land(p.xz)) * .5; }
vec3 picture(vec2 p) {
  vec3 from = vec3(.3, 3.3, 5.2), way = ray(p, from, vec3(.3, .25, 0.), 2.7), light = normalize(vec3(-.6, .8, .25));
  vec3 sky = mix(vec3(.75, .88, .95), vec3(.35, .6, .85), smoothstep(.3, 1., p.y));
  float t = march(from, way, 18.);
  if (t < 0.) return sky;
  vec3 at = from + way * t, n = normalAt(at);
  vec2 id, third;
  vec3 w = weights(at.xz, id, third);
  vec3 c = w.x * paint(id) + w.y * paint(id + third) + w.z * paint(id + 1.);
  c = mix(vec3(.55), c, on);
  float edge = min(w.x, min(w.y, w.z)), dot_ = length((fract(at.xz / size + .5) - .5) * size) / size;
  c *= .5 + .75 * max(dot(n, light), 0.);
  c = mix(c, c * .45, smoothstep(.022, .008, edge) * .75);
  vec3 near_ = w.x > .5 ? paint(id) : w.y > .5 ? paint(id + third) : paint(id + 1.);
  c = mix(c, vec3(.04), smoothstep(.115, .1, dot_));
  c = mix(c, mix(vec3(.3), near_, on), smoothstep(.08, .065, dot_));
  return mix(c, sky, smoothstep(8., 14., t));
}
`,
  },
});
