import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Hemisphere lighting',
  summary: 'Sky color above, ground color below',
  meaning:
    'Soft light with no lamp: faces that point up take the sky color, faces that point down take the ground color. Even things in shade get a clear top and bottom.',
  ask: 'Use hemisphere lighting for the ambient light: light blue on faces pointing up, warm ground color on faces pointing down, blending in between. Do not use one flat ambient color.',
  right: ['Tops blue, undersides the color of the ground', 'Shapes readable without any sun'],
  wrong: ['One flat grey in the shade', 'Reflections of the surroundings (that is environment lighting)'],
  searches:
    'ambient light flat shade looks flat blue on top orange underneath gradient ambient hemispheric sky light ground bounce two tone shadow side',
  confusedWith: [
    'environment-lighting',
    'color-bleeding',
    'colored-shadows',
    'ambient-occlusion',
    'overcast-light',
    'matcap',
  ],
  order: 125,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float mushroom(vec3 p, float size) {
  p /= size;
  float cap = max(length(p - vec3(0., .82, 0.)) - .72, .92 - p.y);
  cap = blend(cap, ring(p - vec3(0., .95, 0.), .66, .06), .08);
  cap = max(cap, -(length((p - vec3(0., .86, 0.)) * vec3(1., 1.9, 1.)) - .56));
  float stem = capsule(p, vec3(0., 0., 0.), vec3(0., 1.15, 0.), .16 + .1 * smoothstep(.5, 0., p.y));
  return blend(cap, stem, .12) * size * .7;
}
float things(vec3 p) {
  float d = mushroom(p - vec3(-.2, 0., 0.), 1.22);
  d = min(d, mushroom(p - vec3(.98, 0., .6), .62));
  return min(d, mushroom(p - vec3(-1.12, 0., .8), .46));
}
float map(vec3 p) { return min(things(p), p.y); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., .42, 6.2), way = ray(p, from, vec3(0., .92, 0.), 5.);
  float t = march(from, way, 60.);
  vec3 above = vec3(.12, .46, 1.), below = vec3(1., .4, .06);
  if (t < 0.) return mix(vec3(.45, .68, .95), vec3(.1, .32, .8), smoothstep(0., .35, way.y));
  vec3 at = from + way * t, n = normalAt(at);
  float open = occlusion(at, n);
  if (at.y < things(at)) return mix(vec3(.62, .22, .05) * mix(.35, 1., open), vec3(.5, .4, .4), smoothstep(8., 50., t));
  vec3 light = mix(vec3(.46), mix(below, above, smoothstep(-.75, .8, n.y)), on);
  return vec3(.92) * light * mix(.72, 1., open);
}
`,
  },
});
