import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Edge wear',
  summary: 'Paint chipped off the corners',
  meaning:
    'Corners and edges are rubbed down to bare metal or wood, because that is where things get touched and bumped. It makes objects look used.',
  ask: 'Add edge wear: chip the paint irregularly along edges and corners to show bare metal, and leave the flat middles mostly clean.',
  right: ['Bare metal only on edges and corners', 'Uneven chips, not a clean line'],
  wrong: ['Scratches spread evenly everywhere', 'A perfect bright outline on every edge'],
  searches:
    'worn chipped paint scratched used old weathered corners rusty metal crate new brand new clean plastic',
  confusedWith: ['grime', 'bevel', 'decals', 'rust', 'peeling-paint', 'surface-imperfections'],
  order: 200,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 spin(vec3 p) { p.xz *= turn(.68); return p; }
float crate(vec3 p) {
  vec3 q = spin(p) - vec3(0., .78, 0.);
  float body = box(q, vec3(.78), .04);
  vec3 a = abs(q);
  float panel = min(box(q, vec3(.56, .56, .9), .03), min(box(q, vec3(.9, .56, .56), .03), box(q, vec3(.56, .9, .56), .03)));
  return max(body, -max(panel, -(max(a.x, max(a.y, a.z)) - .7)));
}
float map(vec3 p) { return min(p.y, crate(p)); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 2.5, 5.), way = ray(p, from, vec3(0., .68, 0.), 3.75), light = normalize(vec3(-.35, .9, .65));
  float t = march(from, way, 14.);
  if (t < 0.) return vec3(.36, .33, .28);
  vec3 at = from + way * t, n = normalAt(at);
  float seen = shadow(at + n * .01, light, .15), open = occlusion(at, n);
  if (at.y < crate(at)) return vec3(.36, .33, .28) * (.35 + .65 * seen) * mix(.5, 1., open);
  vec3 q = abs(spin(at) - vec3(0., .78, 0.));
  float hi = max(q.x, max(q.y, q.z)), lo = min(q.x, min(q.y, q.z)), mid = q.x + q.y + q.z - hi - lo;
  float edge = max(smoothstep(.6, .78, mid), .85 * smoothstep(.1, .0, abs(mid - .585)) * step(.72, hi));
  float chips = fbm(at * 7.) * .75 + fbm(at * 24.) * .4;
  float bare = smoothstep(.02, .07, edge * .78 + chips - 1.04) * on;
  vec3 paint = shine(n, way, light, vec3(.03, .26, .3), 0., .5) * seen + vec3(.03, .26, .3) * .38 * open;
  vec3 metal = shine(n, way, light, vec3(.75, .72, .68), .45, .4) * seen + vec3(.5, .49, .47) * .5 * open;
  return mix(paint, metal, bare);
}
`,
  },
});
