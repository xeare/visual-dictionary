import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Embroidery',
  summary: 'Filled with shiny stitched thread',
  meaning:
    'The picture is sewn onto cloth with colored thread. Each shape is packed with straight, slightly shiny stitches lying side by side, raised above the woven fabric, which shows wherever nothing is sewn.',
  ask: 'Use an embroidery style: fill each shape with tight parallel satin stitches in its own direction, raised with a soft thread sheen and slightly ragged ends, on woven linen. No flat color or knitted loops.',
  right: [
    'Separate threads visible, lying side by side',
    'Each petal and leaf stitched in its own direction',
    'Shapes raised above plain woven cloth',
  ],
  wrong: [
    'Rows of V-shaped loops (that is a knitted look)',
    'Fuzzy cut-out fabric pieces (that is felt)',
    'One stitch direction across the whole picture',
  ],
  searches:
    'stitch stitched sewn sewing needlework thread satin stitch cross stitch hoop patch cloth fabric linen flowers handmade craft textile tapestry',
  confusedWith: ['knitted-look', 'felt', 'cloth', 'fabric-weave', 'quilting', 'denim', 'lace'],
  order: 45,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
float lens(vec2 p, float size, float fat) { p.y = abs(p.y); return length(p + vec2(0., size * fat)) - size * sqrt(1. + fat * fat); }
// Lays thread over a shape. Threads run along the angle given.
vec3 sew(vec3 under, vec2 p, float d, float angle, vec3 color) {
  if (on < .5) return mix(under, color, smoothstep(.0025, -.0025, d));
  vec2 q = p * turn(angle);
  float across = q.y * 88., id = floor(across), f = fract(across) - .5;
  float r = hash(vec2(id, floor(angle * 7.)));
  d += (r - .5) * .016;
  under *= 1. - .5 * smoothstep(.022, -.006, d);
  float round_ = sqrt(max(1. - 4. * f * f, 0.));
  // Thread is plump in the middle of a stitch and dives into the cloth at the edge
  float plump = smoothstep(.0, -.045, d);
  float sheen = pow(round_, 3.) * (.35 + .65 * pow(max(sin(q.x * 9. + r * 1.6 + angle * 3.), 0.), 3.));
  float twist = .9 + .16 * sin((q.x * 230. + f * 5.) + r * 6.);
  vec3 c = color * (.24 + .85 * round_) * (.82 + .3 * r) * (.62 + .42 * plump) * twist + (color * .6 + .1) * sheen * .5;
  return mix(under, c, smoothstep(.003, -.003, d));
}
vec3 flower(vec3 c, vec2 p, vec2 mid, float size, float count, vec3 color, vec3 deep, float tilt) {
  p -= mid;
  for (float i = 0.; i < count; i++) {
    float a = tilt + i / count * 2. * PI;
    vec2 q = p * turn(-a);
    q.x -= size * .56;
    float d = length(q * vec2(.72, 1.25)) - size * .36;
    c = sew(c, p, d, -a, color * (.9 + .16 * mod(i, 2.)));
    q.x += size * .24;
    c = sew(c, p, length(q * vec2(.62, 1.5)) - size * .16, -a, deep);
  }
  // French knots in the middle
  c = sew(c, p, length(p) - size * .2, .6, vec3(.9, .5, .05));
  if (on > .5) for (int i = 0; i < 7; i++) {
    float a = float(i) * 1.047;
    vec2 k = p - (i == 6 ? vec2(0.) : vec2(cos(a), sin(a)) * size * .13);
    float d = length(k) - size * .062;
    c *= 1. - .4 * smoothstep(.012, 0., d);
    c = mix(c, vec3(1., .68, .12) * (.5 + .8 * clamp(.5 - dot(k, vec2(.5, -.7)) / size * 9., 0., 1.)), smoothstep(.003, -.003, d));
  }
  return c;
}
vec3 leaf(vec3 c, vec2 p, vec2 at, float a, float size, vec3 color) {
  vec2 q = (p - at) * turn(-a);
  q.x -= size;
  float d = lens(q, size, .8);
  c = sew(c, p, max(d, q.y), -a + .75, color);
  return sew(c, p, max(d, -q.y), -a - .75, color * 1.25);
}
vec3 stem(vec3 c, vec2 p, vec2 a, vec2 b, vec2 m) {
  // A bent line of short slanted stitches
  float best = 9., along = 0.;
  for (int i = 0; i <= 80; i++) {
    float t = float(i) / 80.;
    vec2 k = mix(mix(a, m, t), mix(m, b, t), t);
    float d = length(p - k);
    if (d < best) { best = d; along = t; }
  }
  vec2 way = normalize(mix(m - a, b - m, along));
  return sew(c, p, best - .017, -atan(way.y, way.x) + .5, vec3(.06, .22, .07));
}
vec3 picture(vec2 p) {
  // Linen: threads going over and under
  vec2 w = p * 64.;
  float over = mod(floor(w.x) + floor(w.y), 2.);
  vec2 f = fract(w) - .5;
  float weave = over > .5 ? sqrt(max(1. - 3.4 * f.y * f.y, 0.)) : sqrt(max(1. - 3.4 * f.x * f.x, 0.));
  vec3 cloth = vec3(.7, .62, .48);
  cloth *= mix(1., (.6 + .45 * weave) * (.88 + .24 * noise(over > .5 ? w * vec2(.3, 1.) : w * vec2(1., .3))), .55 + .45 * on);
  vec3 c = cloth, table = vec3(.055, .1, .13) * (.8 + .4 * noise(p * vec2(4., 90.)));
  c = stem(c, p, vec2(.04, -.74), vec2(-.36, .2), vec2(-.02, -.2));
  c = stem(c, p, vec2(.04, -.74), vec2(.4, -.06), vec2(.12, -.36));
  c = stem(c, p, vec2(.03, -.6), vec2(.1, .52), vec2(-.06, 0.));
  c = leaf(c, p, vec2(-.06, -.32), 2.75, .17, vec3(.09, .3, .1));
  c = leaf(c, p, vec2(.13, -.4), .1, .15, vec3(.09, .3, .1));
  c = leaf(c, p, vec2(.0, -.52), 3.05, .15, vec3(.05, .24, .16));
  c = leaf(c, p, vec2(.01, .1), .75, .12, vec3(.05, .24, .16));
  c = leaf(c, p, vec2(.0, .18), 2.1, .1, vec3(.09, .3, .1));
  c = flower(c, p, vec2(-.38, .17), .33, 6., vec3(.86, .1, .13), vec3(.45, .02, .08), .2);
  c = flower(c, p, vec2(.42, -.03), .28, 5., vec3(.12, .24, .72), vec3(.04, .07, .4), .5);
  c = flower(c, p, vec2(.12, .54), .24, 7., vec3(.95, .62, .72), vec3(.8, .16, .36), .1);
  // The wooden hoop
  float out_ = length(p), hoop = abs(out_ - .93) - .045;
  if (out_ > .93) c = table;
  c *= 1. - .5 * smoothstep(.05, 0., hoop);
  float bend_ = clamp((out_ - .93) / .045, -1., 1.), a = atan(p.y, p.x);
  vec3 wood = vec3(.55, .3, .13) * (.75 + .4 * noise(vec2(a * 5., out_ * 170.))) * (.5 + .7 * sqrt(1. - bend_ * bend_));
  wood *= 1. - .6 * smoothstep(.004, .001, abs(out_ - .925));
  c = mix(c, wood, smoothstep(.003, -.003, hoop));
  float screw = box(p - vec2(0., .985), vec2(.075, .028), .008);
  return mix(c, vec3(.75, .5, .2) * (.5 + .7 * smoothstep(.95, 1.02, p.y)), smoothstep(.003, -.003, screw));
}
`,
  },
});
