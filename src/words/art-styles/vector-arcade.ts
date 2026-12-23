import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Vector arcade',
  summary: 'Thin glowing lines on pure black',
  meaning:
    'The look of late-1970s arcade screens that drew with a beam of light instead of pixels. Everything is a few straight, glowing lines on pure black, with a brighter spot at every corner.',
  ask: 'Use a vector arcade style: draw everything as a few thin, straight, glowing white lines on pure black, brighter dots at line ends and corners, faint fading trails. No fills, textures, pixels or floor grid.',
  right: [
    'Pure black everywhere except thin bright lines',
    'Brighter points where two lines meet',
    'Simple shapes made of only a few straight lines',
  ],
  wrong: [
    'Dense triangles showing how a model is built (that is wireframe)',
    'Pink sunset and floor grid (that is synthwave)',
    'Stair-stepped pixel edges (that is pixel art)',
  ],
  searches:
    'asteroids tempest battlezone geometry wars vectrex vector display oscilloscope monitor glowing lines 1979 80s arcade space ship neon outline retro',
  confusedWith: ['wireframe', 'synthwave', 'line-art'],
  order: 115,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
float seg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, w = b - a; return length(q - w * clamp(dot(q, w) / dot(w, w), 0., 1.)); }
// One stroke of the beam, which lingers at both ends
vec3 beam(vec2 p, vec2 a, vec2 b) {
  float d = seg(p, a, b), ends = min(length(p - a), length(p - b));
  float line = 1.2 * smoothstep(.0068, .0026, d) + .1 * exp(-d * 30.);
  return vec3(.62, .84, 1.) * line + vec3(.85, .93, 1.) * (1.6 * smoothstep(.0125, .004, ends) + .22 * exp(-ends * 42.));
}
vec2 corner(float i, float seed) {
  float a = i / 10. * 2. * PI;
  return vec2(cos(a), sin(a)) * (.66 + .42 * hash(vec2(mod(i, 10.), seed)));
}
void rock(inout vec3 c, vec2 p, vec2 mid, float size, float seed) {
  p -= mid;
  if (length(p) > size * 1.1 + .22) return;
  p *= turn(seed + time * .15);
  float inside = -1., nearest = 9.;
  for (int i = 0; i < 10; i++) {
    vec2 a = corner(float(i), seed) * size, b = corner(float(i) + 1., seed) * size;
    if (on > .5) c += beam(p, a, b);
    nearest = min(nearest, seg(p, a, b));
    if ((a.y > p.y) != (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) inside = -inside;
  }
  if (on > .5) return;
  // An ordinary painted rock, lit from the upper left
  float high = sqrt(clamp(nearest / size * 1.6, 0., 1.)), bumps = fbm(p * 14. + seed);
  vec2 lamp = vec2(-.6, .7) * turn(seed + time * .15);
  float lit = .35 + .55 * high * (bumps * .8 + .4) + .5 * dot(p / size, lamp) * (1. - .3 * high);
  c = mix(c, vec3(.36, .29, .24) * lit * 1.3, smoothstep(-.004, .004, nearest * inside));
}
vec3 picture(vec2 p) {
  vec3 c = vec3(0.);
  if (on < .5) {
    c = mix(vec3(.012, .015, .05), vec3(.07, .03, .13), fbm(p * 1.6 + 3.));
    vec2 cell = floor(p * 26.), f = fract(p * 26.) - .5;
    if (hash(cell) > .93) c += .7 * smoothstep(.12, .02, length(f - (hash(cell + 3.) - .5) * .6));
  }
  rock(c, p, vec2(-.78, .3 + .02 * sin(time * .5)), .33, 1.);
  rock(c, p, vec2(.72, .47), .25, 4.);
  rock(c, p, vec2(.86, -.52), .17, 7.);
  rock(c, p, vec2(-.6, -.62), .13, 11.);
  rock(c, p, vec2(.13, .74), .1, 14.);
  // The ship points at the big rock on the right
  vec2 q = p - vec2(-.04, -.22);
  q *= turn(-.68);
  vec2 nose = vec2(0., .25), left = vec2(-.13, -.15), right = vec2(.13, -.15), l2 = vec2(-.095, -.09), r2 = vec2(.095, -.09);
  float flame = -.2 - .09 * (.5 + .5 * sin(time * 9.));
  if (on > .5) {
    c += beam(q, nose, left) + beam(q, nose, right) + beam(q, l2, r2);
    c += beam(q, vec2(-.05, -.095), vec2(0., flame)) + beam(q, vec2(.05, -.095), vec2(0., flame));
  } else {
    float d = max(max(dot(q - nose, normalize(vec2(.4, .13))), dot(q - nose, normalize(vec2(-.4, .13)))), -q.y - .1);
    float fire = max(abs(q.x) - .05 * (q.y - flame) / .15, q.y + .08);
    c = mix(c, vec3(1., .5, .08), smoothstep(.01, -.01, fire));
    c = mix(c, mix(vec3(.62, .66, .72), vec3(.24, .27, .34), smoothstep(-.004, .004, q.x)), smoothstep(.003, -.003, d));
    c = mix(c, vec3(.1, .42, .62), smoothstep(.003, -.003, length(q * vec2(1.5, 1.) - vec2(0., .06)) - .045));
  }
  // Shots on their way
  for (int i = 0; i < 3; i++) {
    vec2 s = q - vec2(0., .4 + float(i) * .17);
    float d = length(s);
    c += on > .5 ? vec3(.9, .96, 1.) * (smoothstep(.014, .006, d) * 1.6 + .3 * exp(-d * 45.)) : vec3(1., .75, .2) * smoothstep(.014, .008, d);
  }
  // Score and spare ships, drawn with the same beam
  vec2 k = (p - vec2(-aspect + .13, .84)) / .055;
  if (on > .5 && k.x < 10. && abs(k.y) < 5.) {
    float digits[4] = float[4](2., 7., 5., 0.);
    for (int i = 0; i < 4; i++) {
      vec2 s = (k - vec2(float(i) * 1.75, 0.)) * .055;
      const float w = .03, h = .048;
      int n = int(digits[i]);
      if (n != 1) c += .7 * beam(s, vec2(-w, h), vec2(w, h));
      if (n == 2 || n == 5) c += .7 * beam(s, vec2(-w, 0.), vec2(w, 0.));
      if (n != 7) c += .7 * beam(s, vec2(-w, -h), vec2(w, -h));
      if (n == 5 || n == 0) c += .7 * beam(s, vec2(-w, 0.), vec2(-w, h));
      if (n == 2 || n == 0) c += .7 * beam(s, vec2(-w, -h), vec2(-w, 0.));
      if (n != 5) c += .7 * beam(s, vec2(w, 0.), vec2(w, h));
      if (n != 2) c += .7 * beam(s, vec2(w, -h), vec2(w, 0.));
    }
  }
  return c;
}
`,
  },
});
