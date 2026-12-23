import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Felt',
  summary: 'Fuzzy fabric pieces with sewn edges',
  meaning:
    'Everything looks cut from soft wool felt and sewn together by hand: thick, flat pieces with fuzzy edges, visible stitches along the rims, and buttons for eyes.',
  ask: 'Use a felt style: thick, matte wool-felt pieces with fuzzy fiber edges, soft shadows between layers, and visible hand stitches around each rim. No sharp paper edges, no knitted loops, no gloss.',
  right: [
    'Soft, hairy edges on every piece',
    'Evenly spaced hand stitches along the rims',
    'Thick layers that cast small soft shadows',
  ],
  wrong: [
    'Crisp pale edges and paper grain (that is paper cutout)',
    'Rows of V-shaped loops (that is a knitted look)',
    'Shapes filled with shiny thread (that is embroidery)',
  ],
  searches:
    'wool fuzzy fabric soft plush craft handmade sewn stitched applique stuffed toy button eyes cozy kids nursery yoshi woolly fluffy',
  confusedWith: ['paper-cutout', 'knitted-look', 'embroidery', 'claymation', 'fur'],
  order: 44.5,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
float rod(vec2 p, vec2 a, vec2 b, float r) { return capsule(vec3(p, 0.), vec3(a, 0.), vec3(b, 0.), r); }
float tri(vec2 p, vec2 a, vec2 b, vec2 c, float r) {
  vec2 e0 = b - a, e1 = c - b, e2 = a - c, v0 = p - a, v1 = p - b, v2 = p - c;
  vec2 q0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0., 1.), q1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0., 1.), q2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0., 1.);
  float s = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(vec2(dot(q0, q0), s * (v0.x * e0.y - v0.y * e0.x)), vec2(dot(q1, q1), s * (v1.x * e1.y - v1.y * e1.x))), vec2(dot(q2, q2), s * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y) - r;
}
float fibers(vec2 p) {
  vec2 bend_ = p + .05 * vec2(noise(p * 9.), noise(p * 9. + 5.));
  return noise(bend_ * vec2(130., 22.) * turn(.6)) * .4 + noise(bend_ * vec2(24., 140.) * turn(.4)) * .35 + noise(p * 230.) * .25;
}
// Wool at this pixel, worked out once because every piece uses it
float hair, fray, patchy;
// One piece of felt: shape, shape again where its shadow falls, how many stitches go around "heart"
vec3 piece(vec3 under, vec2 p, float d, float shade, vec3 color, vec2 heart, float count, vec3 thread) {
  if (on < .5) return mix(under, color, smoothstep(.0025, -.0025, d));
  under *= 1. - .55 * smoothstep(.035, -.03, shade);
  // Loose wool at the edge, then the thick rim
  float edge = d + (fray - .5) * .03;
  float thick = clamp(-d / .035, 0., 1.);
  vec3 c = color * (.62 + .62 * hair) * (.72 + .3 * thick) * patchy;
  c += color * .12 * smoothstep(.6, .85, hair);
  if (count > 0.) {
    float a = atan(p.y - heart.y, p.x - heart.x) / (2. * PI) * count;
    float dash = abs(fract(a) - .5), row = abs(d + .036);
    float stitch = max(row - .0085, (dash - .29) * .06);
    c *= 1. - .45 * smoothstep(.013, 0., stitch);
    c = mix(c, thread * (.65 + .5 * smoothstep(.009, 0., row)) * (.85 + .25 * sin(a * 40.)), smoothstep(.003, -.003, stitch));
  }
  return mix(under, c, smoothstep(.012, -.008, edge));
}
#define FELT(f, color, heart, count, thread) c = piece(c, p, f(p), f(p + vec2(-.014, .022)), color, heart, count, thread);
#define PLAIN(f, color) FELT(f, color, vec2(0.), 0., color)
float moon(vec2 p) { return max(length(p - vec2(.85, .58)) - .23, -(length(p - vec2(.95, .65)) + -.2)); }
float hillA(vec2 p) { return length((p - vec2(-.75, -1.6)) * vec2(.7, 1.)) - 1.12; }
float hillB(vec2 p) { return length((p - vec2(.7, -1.85)) * vec2(.65, 1.)) - 1.18; }
float tail(vec2 p) { return blend(length((p - vec2(.56, -.42)) * vec2(1., .72)) - .19, length(p - vec2(.4, -.68)) - .13, .2); }
float tip(vec2 p) { return max(tail(p) - .002, .31 - p.y * .9 - .6 - .03 * sin(p.x * 60.) - .0 ); }
float body(vec2 p) { return length((p - vec2(0., -.72)) * vec2(1., .8)) - .36; }
float belly(vec2 p) { return length((p - vec2(0., -.82)) * vec2(1.25, .8)) - .26; }
vec2 side(vec2 p) { return vec2(abs(p.x), p.y); }
float ears(vec2 p) { return tri(side(p), vec2(.12, .4), vec2(.45, .2), vec2(.4, .72), .035); }
float inner(vec2 p) { return tri(side(p), vec2(.24, .4), vec2(.39, .32), vec2(.37, .58), .015); }
float head(vec2 p) { vec2 q = side(p) - vec2(0., .12); return blend(length(q * vec2(.86, 1.)) - .37, tri(q, vec2(0., -.42), vec2(.4, .05), vec2(0., .1), .06), .12); }
float cheeks(vec2 p) { vec2 q = side(p); return max(blend(length((q - vec2(.24, -.05)) * vec2(1., .85)) - .185, tri(q, vec2(0., -.3), vec2(.24, -.12), vec2(0., -.1), .04), .08), head(p) + .012); }
float nose(vec2 p) { return length((p - vec2(0., -.225)) * vec2(.85, 1.1)) - .062; }
float paws(vec2 p) { return length((side(p) - vec2(.17, -.98)) * vec2(.8, 1.)) - .1; }
vec3 picture(vec2 p) {
  hair = fibers(p);
  fray = noise(p * 95.) * .5 + noise(p * 190.) * .5;
  patchy = .9 + .2 * noise(p * 7.);
  vec3 cream = vec3(.95, .87, .72), orange = vec3(.88, .27, .05), dark = vec3(.11, .045, .04);
  vec3 c = vec3(.09, .15, .3);
  c = piece(c, p, -1., 1., c, vec2(0.), 0., c);
  FELT(moon, vec3(1., .75, .28), vec2(.76, .53), 30., vec3(.7, .3, .05))
  for (int i = 0; i < 4; i++) {
    vec2 s = p - (i == 0 ? vec2(-.88, .7) : i == 1 ? vec2(-.62, .38) : i == 2 ? vec2(.62, .16) : vec2(-1.08, .2));
    float a = atan(s.y, s.x), d = length(s) - .043 - .017 * cos(a * 5. + 1.);
    c = piece(c, p, d, d + .008, cream, vec2(0.), 0., cream);
  }
  FELT(hillA, vec3(.1, .3, .22), vec2(-.75, -1.6), 110., vec3(.5, .75, .5))
  FELT(hillB, vec3(.17, .42, .2), vec2(.7, -1.85), 120., vec3(.7, .9, .5))
  FELT(tail, orange, vec2(.52, -.5), 34., vec3(1., .72, .35))
  FELT(body, orange, vec2(0., -.72), 52., vec3(1., .72, .35))
  PLAIN(belly, cream)
  FELT(paws, dark, vec2(0., -.98), 0., dark)
  PLAIN(ears, orange * .85)
  PLAIN(inner, dark)
  FELT(head, orange, vec2(0., .1), 62., vec3(1., .72, .35))
  FELT(cheeks, cream, vec2(0., -.05), 0., vec3(.75, .5, .3))
  PLAIN(nose, dark)
  // Shiny buttons for eyes, sewn on with a cross
  vec2 e = side(p) - vec2(.165, .12);
  float d = length(e) - .058;
  if (on > .5) c *= 1. - .5 * smoothstep(.03, -.01, length(e + vec2(-.008, .014)) - .058);
  vec3 button = vec3(.02, .02, .03);
  if (on > .5) {
    button += .1 * smoothstep(.012, .002, abs(d + .014)) + .5 * smoothstep(.02, .0, length(e - vec2(-.022, .028)));
    vec2 k = e * turn(.785);
    if (min(max(abs(k.x) - .004, abs(k.y) - .022), max(abs(k.y) - .004, abs(k.x) - .022)) < 0.) button = vec3(.85, .7, .45);
  }
  return mix(c, button, smoothstep(.003, -.003, d));
}
`,
  },
});
