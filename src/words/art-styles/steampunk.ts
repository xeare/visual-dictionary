import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Steampunk',
  summary: 'Brass gears, pipes and steam',
  meaning:
    'An imagined Victorian future where every machine runs on steam. Brass gears, copper pipes, rivets, round gauges and leather are left on show instead of hidden inside a casing.',
  ask: 'Use a steampunk style: exposed brass gears that mesh, copper pipes, riveted iron plates, round pressure gauges and drifting steam in warm gaslight. No plastic, no screens, no neon.',
  right: [
    'Brass and copper with dark grime in the corners',
    'Gears that touch and turn together',
    'Rivets, pipes, round dials and wisps of steam',
  ],
  wrong: [
    'Gears glued on that turn nothing',
    'Neon signs and wet streets (that is cyberpunk)',
    'Clean, smooth casings with the machinery hidden',
  ],
  searches:
    'gears cogs brass copper victorian steam engine clockwork airship goggles pipes rivets bioshock infinite dishonored machinery industrial jules verne gauge',
  confusedWith: ['cyberpunk', 'metallic', 'art-deco'],
  order: 111,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
vec2 near(vec2 a, float d, float id) { return d < a.x ? vec2(d, id) : a; }
// A gear facing the camera. Without the style it is a plain, smooth disc.
float gear(vec3 p, float radius, float teeth, float spin) {
  p.xy *= turn(spin);
  float out_ = length(p.xy), around = atan(p.y, p.x);
  float tooth = clamp(sin(around * teeth) * 2.2, -1., 1.) * .05 * on;
  float d = max(out_ - radius - tooth, abs(p.z) - .07);
  if (on > .5) {
    float slice = 2. * PI / 6., a = mod(around, slice) - slice * .5;
    float spoke = abs(out_ * sin(a)) - .055;
    d = max(d, -max(max(out_ - radius * .76, radius * .3 - out_), -spoke));
  }
  d = min(d, max(out_ - radius * .16, abs(p.z) - .13));
  return d * .75 - .008;
}
const vec3 dial = vec3(.72, .42, .2);
// 1 plate, 2 brass, 3 copper, 4 dial face, 5 iron
vec2 world(vec3 p) {
  vec2 d = vec2(p.z, 1.);
  float turn_ = time * .5;
  d = near(d, gear(p - vec3(-.62, .06, .2), .62, 24., turn_), 2.);
  d = near(d, gear(p - vec3(.143, -.445, .2), .3, 12., -turn_ * 2. + .19), 3.);
  d = near(d, gear(p - vec3(-1.05, -.78, .16), .3, 12., -turn_ * 2.), 5.);
  vec3 q = p - dial;
  float out_ = length(q.xy);
  d = near(d, max(out_ - .4, abs(q.z) - .1), 4.);
  d = near(d, length(vec2(out_ - .42, q.z - .1)) - .055, 2.);
  // Pipes, with collars where they join
  float pipe = min(capsule(p, vec3(.72, 1.4, .16), vec3(.72, .8, .16), .1), capsule(p, vec3(.72, .06, .16), vec3(.72, -.62, .16), .1));
  pipe = min(pipe, capsule(p, vec3(.72, -.62, .16), vec3(2., -.62, .16), .1));
  pipe = min(pipe, capsule(p, vec3(-2.2, .92, .16), vec3(.72, .92, .16), .1));
  d = near(d, pipe, 3.);
  float collar = min(box(p - vec3(.72, -.3, .16), vec3(.15, .05, .15), .03), box(p - vec3(1.12, -.62, .16), vec3(.05, .15, .15), .03));
  collar = min(collar, box(p - vec3(.3, .92, .16), vec3(.05, .15, .15), .03));
  d = near(d, min(collar, length(p - vec3(.72, .92, .16)) - .17), 2.);
  if (on > .5) {
    vec2 g = abs(mod(p.xy + vec2(.1, .15), vec2(1.1, .95)) - vec2(.55, .475)) - vec2(.47, .4);
    d = near(d, length(vec3(g, p.z)) - .035, 2.);
    vec2 seam = abs(mod(p.xy + vec2(.1, .15), vec2(1.1, .95)) - vec2(.55, .475)) - vec2(.55, .475);
    d.x = max(d.x, -(length(vec2(max(seam.x, seam.y), p.z)) - .014));
    float a = atan(q.y, q.x), step_ = PI / 5.;
    a = mod(a, step_) - step_ * .5;
    d = near(d, length(vec3(out_ * cos(a) - .5, out_ * sin(a), p.z - .02)) - .04, 5.);
  }
  return d;
}
float map(vec3 p) { return world(p).x; }
vec3 picture(vec2 p) {
  vec3 from = vec3(.35, .1, 6.), way = ray(p, from, vec3(0., 0., .1), 6.), light = normalize(vec3(-.55, .65, .75));
  float t = march(from, way, 12.);
  vec3 at = from + way * t, n = normalAt(at);
  float id = world(at).y, grime = fbm(at * 5.), rough = .28, metal = 1.;
  float open = occlusion(at, n);
  vec3 color;
  if (on > .5) {
    color = id < 1.5 ? vec3(.12, .085, .065) : id < 2.5 ? vec3(.95, .6, .2) : id < 3.5 ? vec3(.9, .36, .17) : id < 4.5 ? vec3(.85, .74, .5) : vec3(.2, .17, .15);
    rough = id < 1.5 ? .55 : .22 + .3 * grime;
    color *= mix(.4, 1.1, smoothstep(.25, .6, grime)) * mix(.35, 1., open);
  } else {
    color = id < 1.5 ? vec3(.68, .7, .72) : id < 2.5 ? vec3(.5, .55, .6) : id < 3.5 ? vec3(.8, .82, .84) : id < 4.5 ? vec3(.9) : vec3(.3, .33, .37);
    metal = 0.;
    rough = .45;
  }
  if (id > 3.5 && id < 4.5) {
    // Marks and a trembling needle on the dial
    vec2 q = at.xy - dial.xy;
    metal = 0.;
    float a = atan(q.x, q.y), out_ = length(q);
    float mark = abs(fract(a * 3.82 + .5) - .5) / 3.82 * out_;
    if (abs(a) < 2.4 && out_ > .27 && out_ < .345 && mark < .009) color = vec3(.04);
    if (a > 1.4 && a < 2.4 && out_ > .25 && out_ < .275) color = vec3(.7, .06, .03);
    q *= turn(-.7 - .06 * sin(time * 5.));
    if (box(q - vec2(0., .1), vec2(.011, .17), 0.) < 0. || out_ < .04) color = vec3(.05, .02, .02);
  }
  float lit = shadow(at + n * .02, light, .1);
  vec3 c = shine(n, way, light, color, metal, rough) * lit * mix(vec3(.85), vec3(1.7, 1.25, .75), on);
  vec3 seen = studio(reflect(way, n), rough);
  c += mix(color * .34, color * seen * vec3(.62, .48, .33), metal) * open;
  if (on > .5) {
    // Steam leaking from the joint, and warm darkness toward the edges
    vec2 s = p - vec2(.72, -.25);
    float up = s.y + .1, wide = .1 + up * .38;
    float steam = smoothstep(.32, .72, fbm(vec2(s.x * 3.2 - up * .7, up * 2.6 - time * .7))) * exp(-pow(abs(s.x - up * .28) / wide, 2.)) * smoothstep(0., .15, up) * smoothstep(1.5, .5, up);
    c = mix(c, vec3(.85, .72, .55), steam * .75);
    c *= mix(vec3(.45, .3, .22), vec3(1.08), smoothstep(1.75, .5, length(p)));
  }
  return c;
}
`,
  },
});
