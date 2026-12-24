import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Faceted gem',
  summary: 'Flat cut faces that flash',
  meaning:
    'A clear stone cut into many small, flat, polished faces at planned angles. Light bounces around inside and comes back out as bright and dark flashes that jump from face to face as it turns.',
  ask: 'Make it a faceted gem: clear colored stone with a flat top and rings of crisp, symmetrical flat faces, light bouncing inside so faces flash bright or dark. No rounded edges, no even glow.',
  right: ['Neighboring faces are sharply bright or dark', 'Straight edges in a regular pattern'],
  wrong: [
    'A smooth dome with one highlight',
    'Solid colored triangles with no light inside (that is flat shading)',
  ],
  searches:
    'diamond ruby sapphire emerald jewel brilliant cut ring crystal treasure sparkle gemstone loot currency shiny polished',
  confusedWith: ['transmission', 'flat-shading', 'geode', 'obsidian', 'dispersion', 'opalescence'],
  order: 116,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.8, .66, .6);
const float grow = 1.02;
vec3 local(vec3 p) { p = (p - vec3(0., .93, 0.)) / grow; p.yz *= turn(-.36); p.xy *= turn(.14); return p; }
float cut(vec3 q) {
  const float k = PI / 4.;
  float r = length(q.xz), a = atan(q.z, q.x);
  float one = r * cos(mod(a, k) - k * .5), two = r * cos(mod(a + k * .5, k) - k * .5);
  float d = max(q.y - .32, max(.57 * one + .82 * q.y - .51, .75 * two + .66 * q.y - .655));
  return max(max(d, one - .87), max(.73 * one - .68 * q.y - .635, .8 * two - .6 * q.y - .7));
}
float dome(vec3 q) { q.y += .05; return (length(q * vec3(1.12, q.y > 0. ? 2. : 1.12, 1.12)) - 1.) * .5; }
float shape(vec3 p) { vec3 q = local(p); return (on > .5 ? cut(q) : dome(q)) * grow * .9; }
vec3 cutNormal(vec3 q) {
  vec2 e = vec2(.0015, 0.);
  return normalize(vec3(cut(q + e.xyy) - cut(q - e.xyy), cut(q + e.yxy) - cut(q - e.yxy), cut(q + e.yyx) - cut(q - e.yyx)));
}
Material material(vec3 p, inout vec3 n) {
  vec3 way = normalize(p - vec3(0., 1.45, 5.2)), blue = vec3(.02, .12, .75);
  if (on < .5) return Material(blue * .5, 0., .05, blue * (.25 + .5 * smoothstep(.3, -.9, dot(n, vec3(-.5, .8, .3)))), 1., 1.);
  vec3 q = local(p), dir = refract(way, n, 1. / 1.75);
  dir.yz *= turn(-.36); dir.xy *= turn(.14);
  float gone = 0.;
  vec3 out_ = vec3(0.);
  float left = 1.;
  for (int i = zero; i < 5; i++) {
    float t = .02;
    for (int j = 0; j < 14; j++) { float d = -cut(q + dir * t); if (d < .002) break; t += d; }
    q += dir * t; gone += t;
    vec3 inner = -cutNormal(q), leaves = refract(dir, inner, 1.75);
    float back = .08;
    if (dot(leaves, leaves) < .1) back = 1.;
    else out_ += left * (1. - back) * (studio(normalize(leaves + vec3(0., .25, .3)), .05) * 1.2 + .1) * exp(-gone * vec3(1.9, .95, .1));
    left *= back;
    dir = reflect(dir, inner);
  }
  out_ += left * .3 * exp(-gone * vec3(1.9, .95, .1));
  return Material(vec3(0.), 0., .03, out_ + blue * .12, 0., 1.6);
}
`),
  },
});
