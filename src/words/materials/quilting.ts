import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Quilting',
  summary: 'Puffy padding held down by stitches',
  meaning:
    'Two layers of cloth with soft filling between them, sewn through in a pattern of lines. The stitches pull the cloth down and the filling puffs up between them. Seen on jackets, blankets, handbags and padded armor.',
  ask: 'Add quilting: soft, rounded pads between straight stitch lines in a diamond pattern, with the cloth pulled tight at the seams and small visible stitches. The pads must really bulge, not just be drawn.',
  right: ['Every pad bulges and shades like a small pillow', 'Visible stitches at the bottom of each valley'],
  wrong: [
    'Flat diamonds printed on cloth',
    'Hard pyramids or studs',
    'Threads crossing everywhere (that is a fabric weave)',
  ],
  searches:
    'puffer jacket quilted padded blanket duvet handbag chanel gambeson armor diamond stitching upholstery chesterfield tufted cushion mattress',
  confusedWith: ['fabric-weave', 'sheen', 'embroidery', 'denim'],
  order: 73,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.42, .68, .6);
vec3 local(vec3 p) { p.y -= .62; p.xz *= turn(.36); return p; }
vec2 grid(vec3 q) { return vec2(q.x + q.y, q.x - q.y) / .37; }
float bag(vec3 q) {
  vec2 g = abs(sin(PI * grid(q)));
  float body = box(q, vec3(.88, .56, .25), .13);
  return body - on * .075 * sqrt(g.x * g.y) * smoothstep(.0, .2, q.z) * smoothstep(.0, .12, .95 - abs(q.x)) + .02;
}
float clasp(vec3 q) { return box(q - vec3(0., .3, .31), vec3(.13, .085, .05), .03); }
float strap(vec3 q) {
  float a = atan(q.y - .5, q.x);
  return max(length(vec2(length((q.xy - vec2(0., .5)) * vec2(1., 1.05)) - .5, q.z)) - .034 - .012 * sin(a * 44.), .48 - q.y);
}
float shape(vec3 p) { vec3 q = local(p); return min(min(bag(q), clasp(q)), strap(q)) * .7; }
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  if (min(clasp(q), strap(q)) < bag(q)) return Material(vec3(.95, .68, .3), 1., .2, vec3(0.), 0., 1.);
  vec2 g = grid(q), off = abs(fract(g - .5) - .5);
  float near = min(off.x, off.y), along = off.x < off.y ? g.y : g.x;
  float stitch = on * smoothstep(.035, .02, near) * step(.35, fract(along * 7.)) * step(.1, q.z);
  return Material(mix(vec3(.72, .11, .2), vec3(1., .72, .7), stitch), 0., .42, vec3(0.), .15, 1.);
}
`),
  },
});
