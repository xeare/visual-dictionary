import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Set dressing',
  summary: 'Props make it feel lived in',
  meaning:
    'Small objects are placed around a bare room or level so it looks used: books, cups, cables, posters, plants. They hint at who lives there.',
  ask: 'Dress the set: add small props in believable groups that show who uses the space, cluster them where people would, and keep walkways clear.',
  right: ['Props sit in small groups, not evenly spread', 'They tell you who lives there'],
  wrong: ['An empty room that looks unfinished', 'So much clutter you lose the way'],
  searches:
    'empty room bare boring props clutter details decoration furniture lived in level looks unfinished objects environment',
  confusedWith: [
    'kitbashing',
    'scattering',
    'practical-lights',
    'symmetry',
    'visual-hierarchy',
    'knolling',
    'rule-of-odds',
    'poisson-disk-scattering',
  ],
  order: 60,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 base;
void put(float d, vec3 color, vec2 p) { base = mix(base * mix(.7, 1., smoothstep(0., .035, d)), color, smoothstep(.003, -.003, d)); }
vec3 picture(vec2 p) {
  base = vec3(.55, .62, .55) * (1.08 - .2 * length(p - vec2(-.4, .5)));
  // Window
  put(box(p - vec2(-.72, .38), vec2(.27, .34), .01), vec3(.9, .88, .82), p);
  put(box(p - vec2(-.72, .38), vec2(.235, .305), 0.), mix(vec3(.75, .9, 1.), vec3(.35, .65, .9), p.y), p);
  put(min(abs(p.x + .72), abs(p.y - .38)) - .012 + step(.3, max(abs(p.x + .72), abs(p.y - .38))), vec3(.9, .88, .82), p);
  float ground = p.y + .55;
  if (ground < 0.) base = vec3(.5, .3, .16) * (.9 + .16 * step(.03, fract((p.x) / (1.5 - p.y) * 9.)));
  put(abs(p.y + .53) - .025, vec3(.85, .82, .75), p);
  if (on > .5) {
    put(length((p - vec2(.1, -.8)) * vec2(.36, 1.4)) - .22, vec3(.62, .16, .12), p);
    put(abs(length((p - vec2(.1, -.8)) * vec2(.36, 1.4)) - .16) - .012, vec3(.95, .8, .55), p);
  }
  // Desk and chair
  put(box(p - vec2(.42, -.1), vec2(.56, .03), .008), vec3(.42, .22, .1), p);
  put(box(vec2(abs(p.x - .42) - .5, p.y + .4), vec2(.025, .28), .0), vec3(.36, .18, .08), p);
  put(box(p - vec2(-.38, -.42), vec2(.17, .025), .01), vec3(.2, .24, .3), p);
  put(box(p - vec2(-.54, -.2), vec2(.02, .25), .01), vec3(.2, .24, .3), p);
  put(box(vec2(abs(p.x + .38) - .15, p.y + .58), vec2(.014, .15), 0.), vec3(.2, .24, .3), p);
  // Shelf
  put(box(p - vec2(.42, .52), vec2(.5, .02), .004), vec3(.42, .22, .1), p);
  if (on < .5) return base;
  // Books, a trophy and a plant on the shelf
  for (int i = 0; i < 9; i++) {
    float f = float(i), tall = .1 + .045 * hash(vec2(f, 2.));
    vec2 q = p - vec2(-.02 + f * .048, .54 + tall);
    if (i == 8) q = (q - vec2(.03, -.01)) * turn(.32);
    put(box(q, vec2(.019 + .004 * hash(vec2(f, 1.)), tall), .003), .15 + .6 * (.5 + .5 * cos(6.28 * (f * .27 + vec3(0., .36, .62)))), p);
  }
  put(box(p - vec2(.78, .6), vec2(.055, .06), .012), vec3(.75, .36, .2), p);
  for (int i = 0; i < 6; i++) { float a = -1.1 + .44 * float(i); vec2 q = (p - vec2(.78, .65)) * turn(-a); put(length((q - vec2(0., .11)) * vec2(3.2, 1.)) - .11, vec3(.12, .42, .16) * (.8 + .1 * float(i)), p); }
  // Posters and notes
  put(box((p - vec2(-.17, .5)) * turn(.04), vec2(.13, .18), 0.), vec3(.95, .72, .2), p);
  put(length(p - vec2(-.17, .53)) - .07, vec3(.75, .12, .1), p);
  for (int i = 0; i < 4; i++) { float f = float(i); put(box((p - vec2(.08 + f * .13, .3 - .05 * mod(f, 2.))) * turn(.12 * sin(f * 4.)), vec2(.045, .045), 0.), i % 2 == 0 ? vec3(1., .9, .4) : vec3(.95, .6, .65), p); }
  // On the desk: a screen, a lamp, mugs and papers
  put(box(p - vec2(.36, .1), vec2(.21, .14), .012), vec3(.05), p);
  put(box(p - vec2(.36, .1), vec2(.19, .12), 0.), mix(vec3(.05, .2, .3), vec3(.1, .5, .6), step(.5, fract(p.y * 22.)) * step(p.x, .28 + .22 * hash(vec2(floor(p.y * 22.), 1.)))), p);
  put(box(p - vec2(.36, -.055), vec2(.02, .025), 0.), vec3(.05), p);
  put(box(p - vec2(.7, -.035), vec2(.03, .035), .006), vec3(.85, .3, .15), p);
  put(abs(length(p - vec2(.735, -.035)) - .02) - .005, vec3(.85, .3, .15), p);
  put(box(p - vec2(.04, -.052), vec2(.09, .02), 0.), vec3(.9), p);
  put(box((p - vec2(.05, -.02)) * turn(.08), vec2(.08, .012), 0.), vec3(.3, .45, .7), p);
  put(min(box((p - vec2(.88, .03)) * turn(-.3), vec2(.008, .11), 0.), box(p - vec2(.88, -.062), vec2(.05, .01), 0.)), vec3(.1), p);
  put(box((p - vec2(.82, .15)) * turn(.7), vec2(.075, .04), .015), vec3(.9, .65, .1), p);
  // A jacket on the chair, a bin, and a cat
  put(box(p - vec2(-.545, -.16), vec2(.045, .19), .035), vec3(.7, .2, .12), p);
  put(box(p - vec2(.42, -.56), vec2(.09 + .05 * (p.y + .56), .12), .01), vec3(.3, .33, .36), p);
  put(min(length(p - vec2(.4, -.43)) - .035, length(p - vec2(.46, -.42)) - .03), vec3(.93), p);
  vec2 k = p - vec2(-.05, -.72);
  float cat = min(length(k * vec2(.75, 1.)) - .09, length(k - vec2(-.11, .08)) - .055);
  cat = min(cat, max(abs(abs(k.x + .11) - .033) - .018 + (k.y - .12) * .5, max(.1 - k.y, k.y - .16)));
  cat = min(cat, max(abs(length((k - vec2(.12, -.0)) * vec2(1., .8)) - .08) - .014, -.0 - k.y));
  put(cat, vec3(.1, .08, .09), p);
  return base;
}
`,
  },
});
