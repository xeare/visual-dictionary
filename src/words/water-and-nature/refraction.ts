import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Refraction',
  summary: 'Things look bent through water',
  meaning:
    'Light changes direction when it enters water or glass, so whatever is behind or below the surface looks shifted, bent or magnified.',
  ask: 'Add refraction: shift and bend what is seen through the water or glass according to its surface, and keep things in front of it unaffected.',
  right: ['A straw looks broken at the waterline', 'Things inside look larger'],
  wrong: ['Seeing straight through as if nothing were there', 'Things in front being distorted too'],
  searches:
    'bent straw glass water distortion lens magnify see through bend pencil broken aquarium shifted ior',
  confusedWith: ['transmission', 'heat-shimmer', 'water-reflections', 'water-droplets', 'dispersion'],
  order: 70,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 back(vec2 p) {
  vec2 q = p * 3.2;
  float dots = length(fract(vec2(q.x + .5 * mod(floor(q.y), 2.), q.y)) - .5) - .2;
  return mix(vec3(.93, .8, .55), vec3(.86, .3, .2), smoothstep(.02, -.02, dots));
}
vec3 things(vec2 p, vec3 c, float shift, float grow) {
  // Two pencils
  for (int i = 0; i < 2; i++) {
    vec2 q = (p - vec2(i == 0 ? .1 + shift : -.12 + shift, .1)) * turn(i == 0 ? -.3 : .22);
    float wide = .052 * grow;
    vec3 color = i == 0 ? vec3(.98, .72, .06) : vec3(.12, .35, .75);
    float body = box(q - vec2(0., .1), vec2(wide, .8), 0.);
    color *= abs(q.x) < wide * .36 ? 1.12 : q.x < 0. ? .92 : .66;
    if (q.y > .74) color = vec3(.55, .57, .6);
    if (q.y > .82) color = vec3(.9, .45, .45);
    c = mix(c, color, smoothstep(.004, -.004, body));
  }
  return c;
}
vec3 picture(vec2 p) {
  vec3 c = back(p);
  float table = -.8;
  if (p.y < table) c = vec3(.4, .22, .12) * (.9 + .25 * noise(vec2(p.x * 3., p.y * 40.)));
  float half_ = .5, level = .24, inside = box(p - vec2(0., -.2), vec2(half_, .62), .06);
  float rim = .035;
  if (p.y < table) c *= mix(.55, 1., smoothstep(0., .25, length((p - vec2(.12, -.84)) * vec2(.7, 2.4)) - .32));
  bool wet = inside < -.03 && p.y < level;
  if (wet) {
    // The glass is round, so it acts as a lens
    float x = p.x / (half_ - .03), lens = mix(x, -x * 1.35 + .1 * x * x * x, on);
    c = back(vec2(lens * (half_ - .03) * mix(1., 1.35, on), p.y));
    if (p.y < table + .1) c = vec3(.4, .22, .12) * 1.1;
    c = things(p, c, .17 * on, 1. + .62 * on) * vec3(.8, .95, 1.);
    c *= 1. - .35 * pow(abs(x), 6.);
  } else c = things(p, c, 0., 1.);
  if (inside < 0.) {
    c = mix(c, vec3(.9, .96, 1.), smoothstep(-.035, -.0, inside) * .5 + .05);
    c += vec3(.8) * smoothstep(.022, .0, abs(p.x + .4)) * smoothstep(-.75, -.4, p.y) * smoothstep(.42, .1, p.y) * .7;
  }
  float surface = length((p - vec2(0., level)) * vec2(1., 6.)) - half_ + .04;
  if (surface < 0.) c = mix(things(p, vec3(.72, .87, .92), 0., 1.), c, .35);
  if (abs(surface) < .016) c = mix(c, vec3(1.), .6);
  float lip = abs(length((p - vec2(0., .42)) * vec2(1., 6.)) - half_) - .02;
  return mix(c, vec3(.95, .98, 1.), smoothstep(.01, -.01, lip) * .75);
}
`,
  },
});
