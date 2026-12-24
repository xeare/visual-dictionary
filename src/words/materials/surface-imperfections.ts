import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Surface imperfections',
  summary: 'Fingerprints, smudges and hairline scratches',
  meaning:
    'The faint marks every used object has: fingerprints, wiped smears and hair-thin scratches. You mostly see them where light reflects, because they blur or break the shine. Without them, things look too clean to be real.',
  ask: 'Add surface imperfections: faint fingerprints, wiped smudges and hairline scratches that change only how sharp the shine is, so they appear inside reflections and vanish elsewhere. Subtle and uneven. Do not paint them as dirt.',
  right: ['Marks show up inside reflections', 'Uneven: some areas stay clean'],
  wrong: [
    'A perfect, spotless mirror',
    'Brown dirt in the corners (that is grime)',
    'A pale film over everything (that is a dust layer)',
  ],
  searches:
    'fingerprints smudges scratches greasy glass phone screen too clean fake cgi realistic smears used worn roughness map',
  confusedWith: [
    'roughness',
    'grime',
    'dust-layer',
    'edge-wear',
    'brushed-metal',
    'cracked-glass',
    'detail-texture',
  ],
  order: 209,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float print_(vec2 p, vec2 at, float a) {
  vec2 q = (p - at) * turn(a);
  float r = length(q * vec2(1.25, .9));
  vec2 w = q + vec2(0., .05) + .02 * vec2(noise(q * 14.), noise(q * 14. + 9.));
  float lines = smoothstep(.25, .75, .5 + .5 * sin(length(w * vec2(1.15, .8)) * 175. + 2. * atan(w.x, w.y)));
  return lines * smoothstep(.2, .14, r) * (.55 + .6 * noise(q * 13. + a));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(p * .9, 0.);
  float panel = box(p, vec2(1.12, .8), .1), glass = box(p, vec2(1.05, .73), .05);
  if (panel > 0.) return vec3(.62, .55, .46) * (.45 + .5 * smoothstep(.0, .22, panel)) * (.95 + .1 * noise(p * vec2(4., 60.)));
  if (glass > 0.) return vec3(.05) + .1 * smoothstep(.0, .07, glass);
  // A window reflected in dark glass
  vec2 w = p - vec2(-.12, .06);
  w.x += w.y * .35;
  float frame = max(box(w, vec2(.64, .58), .02), .028 - min(abs(w.x), abs(w.y)));
  float marks = 0., smear = 0., scratch = 0.;
  if (on > .5) {
    marks = max(print_(p, vec2(-.42, .32), .3), max(print_(p, vec2(.13, .36), -.35), max(print_(p, vec2(-.02, -.22), .15), print_(p, vec2(.72, -.3), -.5))));
    vec2 q = (p - vec2(-.3, -.95)) * turn(.25);
    float arc = length(q);
    smear = smoothstep(.45, .8, noise(vec2(arc * 34., atan(q.y, q.x) * 1.5))) * smoothstep(.22, .1, abs(arc - .72)) * smoothstep(1.2, .5, abs(atan(q.x, q.y)));
    for (int i = 0; i < 9; i++) {
      float k = float(i), a = 6.28 * hash(vec2(k, 2.));
      vec2 s = (p - 1.4 * (vec2(hash(vec2(k, 5.)), hash(vec2(k, 8.))) - .5)) * turn(a);
      scratch = max(scratch, smoothstep(.0045, .001, abs(s.y - .12 * s.x * s.x)) * smoothstep(.4, .1, abs(s.x)) * (.4 + .6 * hash(vec2(k, 9.))));
    }
  }
  float blur = .006 + .11 * smear + .05 * marks;
  float light = smoothstep(blur, -blur, frame), haze = smoothstep(.6, -.3, frame);
  vec3 c = vec3(.012, .015, .02) + vec3(.62, .78, .9) * light * (1. - .62 * marks) * (1. - .4 * smear);
  c += vec3(.35, .42, .48) * haze * (marks * .28 + smear * .2) * (1. - light);
  return c + vec3(.9, .95, 1.) * scratch * (.1 + .6 * haze) * (light > .5 ? -.55 : 1.);
}
`,
  },
});
