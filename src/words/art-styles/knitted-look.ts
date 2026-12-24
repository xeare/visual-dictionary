import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Knitted look',
  summary: 'Made of yarn stitches',
  meaning:
    'Everything looks knitted from thick yarn, like a homemade toy or sweater: rows of small V-shaped stitches follow each shape, and the edges are soft and fuzzy.',
  ask: 'Give it a knitted look: rows of V-shaped yarn stitches that follow each shape, soft matte light and a fuzzy outline of loose fibers. Do not just lay a flat wool photo over smooth models.',
  right: ['V-shaped stitches in neat rows', 'Rows wrap around each shape', 'Fuzzy, soft edges'],
  wrong: [
    'A flat pattern that ignores the shape',
    'Crisp, shiny edges',
    'Only a soft bright edge (that is sheen)',
  ],
  searches:
    'yarn wool felt crochet knit sweater fabric plush stuffed toy craft yoshi kirby woolly unravel cozy stitched handmade fuzzy',
  confusedWith: [
    'claymation',
    'cloth',
    'sheen',
    'embroidery',
    'felt',
    'fabric-weave',
    'chainmail',
    'denim',
    'wicker',
  ],
  order: 44,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
float clock() { return time; }
// The fighter from simple shapes: x is distance, y is which part it is.
vec2 part(vec2 a, float d, float id) { return d < a.x ? vec2(d, id) : a; }
vec3 local(vec3 p) { p -= vec3(-.12, 0., .1); p.xz *= turn(-.2 * sin(clock() * .55)); return p; }
vec3 onArm(vec3 p) { p -= vec3(.08, .8, .27); p.xy *= turn(.62); return p; }
vec3 onTail(vec3 p) { p -= vec3(-.2, .9, .13); p.xy *= turn(.78 + .05 * sin(clock() * 2.4)); return p; }
vec2 fighter(vec3 p) {
  p = local(p);
  float out_ = length(p.xz);
  vec2 d = vec2(capsule(p, vec3(-.12, .08, -.12), vec3(-.12, .32, -.12), .1), 1.);
  d = part(d, capsule(p, vec3(.12, .08, .13), vec3(.12, .32, .13), .1), 1.);
  d = part(d, max(out_ - mix(.4, .17, clamp((p.y - .28) / .68, 0., 1.)), abs(p.y - .6) - .3) * .9 - .03, 2.);
  d = part(d, length(p - vec3(0., 1.25, 0.)) - .39, 3.);
  vec3 q = p - vec3(0., 1.33, 0.);
  d = part(d, max(length(q) - .46, -q.y) - .012, 4.);
  d = part(d, ring(q, .445, .06), 5.);
  d = part(d, capsule(p, vec3(0., 1.75, 0.), vec3(-.05, 1.93, 0.), .05), 5.);
  d = part(d, ring(p - vec3(0., .92, 0.), .22, .1), 6.);
  q = onTail(p);
  d = part(d, box(q + vec3(.45, 0., 0.), vec3(.46, .095, .045), .04), 6.);
  q = onArm(p);
  d = part(d, capsule(q, vec3(0.), vec3(.32, 0., 0.), .085), 2.);
  d = part(d, length(q - vec3(.4, 0., 0.)) - .105, 3.);
  d = part(d, box(q - vec3(.5, 0., 0.), vec3(.045, .17, .06), .03), 5.);
  d = part(d, box(q - vec3(.93, 0., 0.), vec3(.42, .065, .03), .025), 7.);
  for (int i = 0; i < 2; i++) {
    float a = i == 0 ? .35 : 1.02;
    d = part(d, length((p - vec3(cos(a) * .375, 1.17, sin(a) * .375)) * vec3(1., .72, 1.)) - .06, 8.);
  }
  return d;
}

// Where on the knitting a point lies: x counts stitches across, y counts rows.
vec2 weave(vec3 at, float id) {
  vec3 p = local(at), arm = onArm(p), tail = onTail(p);
  if (id > 8.5) return id > 9.5 ? at.xy * vec2(7., 9.) : at.xz * vec2(7., 9.) + vec2(.5, 0.);
  if (id > 6.5) return vec2(arm.y * 14. + .5, arm.x * 13.);
  if (id > 5.5 && p.x < -.24 && p.y < .9) return vec2(tail.y * 10.5 + .5, tail.x * 13.);
  if (arm.x > .02 && length(arm.yz) < .16 && p.y < 1.2) return vec2(atan(arm.y, arm.z) * .955, arm.x * 13.);
  if (p.y < .3) return vec2(atan(p.z - (p.x < 0. ? -.12 : .13), p.x - (p.x < 0. ? -.12 : .12)) * 1.114, p.y * 13.);
  float around = atan(p.z, p.x) / (2. * PI);
  if (id < 2.5) return vec2(around * 22., p.y * 12.5);
  vec3 q = p - vec3(0., 1.28, 0.);
  return vec2(around * 24., asin(clamp(q.y / length(q), -1., 1.)) * 5.2);
}
// Height of the yarn, 0 to 1: two plump strands leaning together into a V.
float stitch(vec2 w) {
  float side = abs(fract(w.x) - .5);
  float along = fract(w.y - side * 1.15) - .5;
  float a = (side - .25) / .25;
  return sqrt(clamp(1. - a * a, 0., 1.)) * sqrt(clamp(1. - along * along * 3.4, 0., 1.));
}
vec2 world(vec3 p) {
  vec2 d = fighter(p);
  d = part(d, p.y, 9.);
  return part(d, p.z + 1.5, 10.);
}
float map(vec3 p) {
  vec2 d = world(p);
  if (on < .5 || d.x > .06 || d.y == 8.) return d.x;
  return (d.x - .028 * stitch(weave(p, d.y)) + .012) * .55;
}
vec3 tint(float id) {
  return id < 1.5 ? vec3(.12, .06, .05) : id < 2.5 ? vec3(.06, .17, .5) : id < 3.5 ? vec3(.92, .62, .4) : id < 4.5 ? vec3(.4, .15, .07)
    : id < 5.5 ? vec3(.2, .08, .045) : id < 6.5 ? vec3(1., .52, .06) : id < 7.5 ? vec3(.6, .63, .68) : id < 8.5 ? vec3(.012) : id < 9.5 ? vec3(.62, .16, .2)
    : vec3(.72, .3, .32);
}
vec3 picture(vec2 p) {
  vec3 from = vec3(1.2, 2., 6.7), way = ray(p, from, vec3(.06, 1.17, 0.), 7.4), light = normalize(vec3(.7, .85, .8));
  // March by hand, to remember how closely the ray passed the fighter
  float t = 4.5, closest = 9., where_ = 0.;
  for (int i = zero; i < 130; i++) {
    vec3 q = from + way * t;
    float d = map(q);
    if (d < .002) break;
    float f = fighter(q).x;
    if (f < closest) { closest = f; where_ = t; }
    t += min(d, .25);
    if (t > 14.) break;
  }
  vec3 at = from + way * t, n = normalAt(at);
  float id = world(at).y;
  vec3 color = tint(id);
  float high = id == 8. ? 1. : stitch(weave(at, id));
  if (id != 8.) {
    vec2 w = weave(at, id);
    float side = abs(fract(w.x) - .5);
    color *= mix(1., (.38 + .72 * high) * (.86 + .28 * sin((w.y + side * 1.6) * 26.)), on);
  }
  float shade = shadow(at + n * .03, light, .16), open = occlusion(at, n);
  vec3 c = color * max(dot(n, light), 0.) * shade * vec3(2.1, 2., 1.8) + color * (.42 + .2 * n.y) * open;
  if (id == 8.) c += shine(n, way, light, color, 0., .2) * 1.5;
  float rim = pow(1. - max(dot(n, -way), 0.), 3.);
  c += on * color * rim * .5 * open;
  // Loose fibers just outside the shape
  if (id > 8.5 && closest < .05) {
    vec3 q = from + way * where_;
    float hair = noise(vec2(atan(q.y - 1.1, q.x) * 90., closest * 40. + 3.)) * .6 + noise(q * 60.) * .4;
    float fuzz = on * smoothstep(.45, .8, hair + .45 * smoothstep(.04, 0., closest)) * smoothstep(.05, .0, closest);
    c = mix(c, tint(fighter(q).y) * 1.15 + .04, fuzz * .8);
  }
  return c;
}
`,
  },
});
