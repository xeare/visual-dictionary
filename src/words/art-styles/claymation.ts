import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Claymation',
  summary: 'Lumpy clay with fingerprints',
  meaning:
    'Everything looks molded by hand from soft modeling clay: dented, matte, a little uneven, with fingerprints pressed in. It moves in small steps, like a film shot one photo at a time.',
  ask: 'Use a claymation look: soft matte clay with dents, uneven edges and a few faint fingerprints, and stepped stop-motion movement at about 12 poses a second. Not smooth shiny plastic, not plain gray clay renders.',
  right: [
    'Dents and fingerprints in the surface',
    'Edges are never perfectly round',
    'Movement goes in small steps',
  ],
  wrong: [
    'Smooth, shiny plastic shapes',
    'The same fingerprint repeated everywhere',
    'A plain gray model without colors (that is a clay render)',
  ],
  searches:
    'plasticine play-doh stop motion clay wallace neverhood handmade handcrafted lumpy squishy fingerprints molded armikrog puppet',
  confusedWith: [
    'on-twos',
    'paper-cutout',
    'voxel',
    'miniature-look',
    'subsurface-scattering',
    'knitted-look',
    'felt',
    'papercraft',
    'toy-bricks',
  ],
  order: 42,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
float detail = 0.;
// Clay is moved by hand between photos, so its clock jumps.
float clock() { return on > .5 ? floor(time * 10.) / 10. : time; }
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

// Presses from thumbs: a shallow dent, and inside it the curved ridges of a fingerprint.
float thumbs(vec3 p) {
  float pressed = 0.;
  vec3 cell = floor(p / .34);
  for (int i = 0; i < 8; i++) {
    vec3 c = cell + vec3(i & 1, (i >> 1) & 1, (i >> 2) & 1) - step(fract(p / .34), vec3(.5));
    vec3 to = p - (c + .5 + .5 * (vec3(hash(c), hash(c + 5.), hash(c + 9.)) - .5)) * .34;
    float r = length(to), inside = smoothstep(.15, .06, r);
    pressed += inside * .022;
    vec3 q = to + .03 * (vec3(noise(p * 9.), noise(p * 9. + 7.), 0.) - .5);
    // Only some presses kept their print, and none on the backdrop. Its ridges arch rather than form rings
    float kept = step(.45, hash(c + 21.)) * smoothstep(-1.9, -1.5, p.z) * step(.12, p.y);
    q.xy *= turn(6.3 * hash(c + 31.));
    pressed += detail * kept * inside * .0028 * sin(length(q * vec3(1., .55, 1.) + vec3(0., .075, 0.)) * 230.);
  }
  return pressed;
}
float lumps(vec3 p) {
  float step_ = floor(clock() * 5.);
  return (noise(p * 5.5 + step_ * .05) - .5) * .06 + (noise(p * 14.) - .5) * .02 + thumbs(p + .004 * step_);
}
vec2 world(vec3 p) {
  vec2 d = fighter(p);
  d = part(d, p.y - .16 * smoothstep(-.6, -2.4, p.z) * noise(p.xz * 1.6), 9.);
  // A tree and a cloud, rolled into balls and stuck together
  d = part(d, capsule(p, vec3(-1.55, 0., -1.2), vec3(-1.5, 1.3, -1.2), .16), 5.);
  float leaves = min(length(p - vec3(-1.6, 1.9, -1.2)) - .62, length(p - vec3(-1.05, 1.55, -1.1)) - .36);
  d = part(d, min(leaves, length(p - vec3(-2.1, 1.5, -1.1)) - .42), 10.);
  float cloud = min(length(p - vec3(1.35, 1.95, -2.3)) - .34, length(p - vec3(1.75, 1.85, -2.3)) - .27);
  d = part(d, min(cloud, length(p - vec3(.98, 1.82, -2.3)) - .25), 11.);
  return part(d, p.z + 2.6, 12.);
}
float map(vec3 p) {
  float d = world(p).x;
  if (on < .5 || d > .12) return d;
  return (d + lumps(p) * (p.z < -2.1 ? .4 : .85)) * .72;
}
vec3 tint(float id) {
  return id < 1.5 ? vec3(.09, .05, .04) : id < 2.5 ? vec3(.05, .16, .55) : id < 3.5 ? vec3(.93, .58, .33) : id < 4.5 ? vec3(.36, .13, .05)
    : id < 5.5 ? vec3(.17, .07, .035) : id < 6.5 ? vec3(1., .5, .04) : id < 7.5 ? vec3(.62, .66, .7) : id < 8.5 ? vec3(.015) : id < 9.5 ? vec3(.2, .42, .08)
    : id < 10.5 ? vec3(.85, .19, .04) : id < 11.5 ? vec3(.9, .88, .82) : vec3(.12, .45, .55);
}
vec3 picture(vec2 p) {
  vec3 from = vec3(1., 1.9, 7.2), way = ray(p, from, vec3(.12, 1.06, 0.), 6.9), light = normalize(vec3(.75, .8, .75));
  float t = march(from, way, 20.);
  if (t < 0.) return vec3(.12, .45, .55);
  vec3 at = from + way * t;
  float id = world(at).y;
  detail = on;
  vec3 n = normalAt(at);
  detail = 0.;
  vec3 color = tint(id);
  color *= mix(1., .82 + .36 * noise(at * 8.), on);
  float shade = shadow(at + n * .02, light, .1), open = occlusion(at, n);
  vec3 c = shine(n, way, light, color, 0., mix(.22, .62, on)) * shade * vec3(2.3, 2.15, 1.9);
  c += color * (.34 + .24 * n.y) * open;
  c += (1. - on) * .25 * color.g * pow(1. - max(dot(n, -way), 0.), 3.) * open;
  return c;
}
`,
  },
});
