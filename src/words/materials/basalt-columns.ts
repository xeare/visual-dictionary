import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Basalt columns',
  summary: 'Six-sided stone pillars, tightly packed',
  meaning:
    'When thick lava cools slowly it shrinks and cracks into tall pillars, mostly six-sided, packed like pencils in a box. They break at different heights and make natural steps, often beside the sea.',
  ask: 'Shape the cliff as basalt columns: tightly packed vertical stone pillars, mostly six-sided, about 50 cm wide, broken at different heights like steps, dark grey with thin horizontal cracks. No gaps between them.',
  right: ['Straight-sided pillars that touch', 'Flat tops at stepped heights'],
  wrong: [
    'Square or blocky steps (that is voxel)',
    'Pillars standing apart like posts',
    'A rounded, lumpy cliff',
  ],
  searches:
    'giants causeway iceland hexagon rocks lava pillars cliff hexagonal stone steps coast volcanic columnar honeycomb rock',
  confusedWith: ['hex-grid', 'voxel', 'terracing', 'honeycomb', 'cracked-mud'],
  order: 188,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
const float wide = .24;
float cliff(vec2 p) { return 2.6 * smoothstep(1.3, -.9, p.y + .3 * sqrt(.1 + p.x * p.x) + .45 * sin(p.x * 1.5 + .6)) - .22; }
float top_(vec2 id) { return cliff(id) + (hash(id * 7.3) - .5) * .34 * smoothstep(-.3, .3, cliff(id)); }
float pillars(vec3 p) {
  float best = 9., row = floor(p.z / (wide * 1.732) + .5);
  for (int j = -1; j <= 1; j++) {
    float r = row + float(j), odd = .5 * mod(r, 2.), x = floor(p.x / (2. * wide) - odd + .5);
    for (int i = -1; i <= 1; i++) {
      vec2 id = vec2((x + float(i) + odd) * 2. * wide, r * wide * 1.732), q = abs(p.xz - id);
      float d = max(q.x, q.x * .5 + q.y * .866) - wide + .012;
      best = min(best, max(d, p.y - top_(id)));
    }
  }
  return best;
}
float map(vec3 p) {
  if (on > .5) return pillars(p) * .8;
  return (p.y - cliff(p.xz) - .1 * noise(p * 2.5)) * .5;
}
vec3 picture(vec2 p) {
  vec3 from = vec3(1.2, 2.3, 8.2), way = ray(p, from, vec3(.15, .95, 0.), 3.5), light = normalize(vec3(.75, .8, .55));
  vec3 sky = mix(vec3(.93, .8, .62), vec3(.33, .52, .66), smoothstep(-.1, .28, way.y));
  float t = march(from, way, 22.), sea = -from.y / way.y;
  if (sea > 0. && (t < 0. || sea < t)) {
    vec3 at = from + way * sea;
    float wave = noise(vec2(at.x * 1.6, at.z * 5.) + time * .3);
    vec3 c = mix(vec3(.02, .2, .24), vec3(.1, .42, .45), wave);
    float foam = smoothstep(.12, .0, map(at) * mix(2.4, 1., on) + .1 * (noise(at.xz * 6. + time * .2) - .5));
    c = mix(c, vec3(.85, .92, .92), foam * .85);
    return mix(c, vec3(.93, .8, .62), smoothstep(8., 40., sea));
  }
  if (t < 0.) return sky;
  vec3 at = from + way * t, n = normalAt(at);
  float cracks = on * smoothstep(.05, .0, abs(fract(at.y * 2.3 + 5. * hash(floor(at.xz * 1.9 + 9.))) - .5)) * step(n.y, .5);
  vec3 c = vec3(.17, .16, .175) * (.65 + .7 * fbm(at * 4.)) * (1. - .5 * cracks);
  c = mix(c, vec3(.23, .25, .1), smoothstep(.7, .95, n.y) * smoothstep(.3, .8, at.y) * .75);
  c = c * (vec3(2.9, 2.5, 2.) * max(dot(n, light), 0.) * shadow(at + n * .02, light, .06) + vec3(.45, .55, .65) * occlusion(at, n));
  return mix(c, sky, smoothstep(7., 24., t) * .5);
}
`,
  },
});
