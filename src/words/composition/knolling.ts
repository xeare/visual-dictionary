import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Knolling',
  summary: 'Items laid out flat, squared up',
  meaning:
    'Objects are laid on a plain surface and seen from straight above, all parallel or at right angles, with even gaps and nothing overlapping. It turns a messy pile into a tidy catalog, good for loadouts and inventories.',
  ask: 'Lay the items out by knolling: seen from straight above on a plain background, every item parallel or at right angles to the others, with even gaps and no overlaps.',
  right: ['Every item is upright or exactly sideways', 'Gaps between them are even'],
  wrong: [
    'Items at random angles, or overlapping',
    'Seen from the side, so shapes hide each other',
    'Copies of one item in a grid',
  ],
  searches:
    'flat lay flatlay top down items arranged neatly tidy inventory loadout equipment screen tools organized grid gear overhead kit',
  confusedWith: ['set-dressing', 'symmetry', 'isometric', 'top-down'],
  order: 62,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 c;
void put(float d, vec3 tint) {
  c = mix(c, tint, smoothstep(.006, -.006, d));
}
void item(int i, vec2 q) {
  if (i == 0) { // sword
    put(max(box(q - vec2(0., .16), vec2(.045, .5), .0), abs(q.x) * 1.4 + q.y - .66), vec3(.8, .86, .9));
    put(box(q - vec2(.022, .12), vec2(.022, .44), .0), vec3(.55, .63, .7));
    put(box(q + vec2(0., .36), vec2(.15, .03), .02), vec3(.95, .65, .12));
    put(box(q + vec2(0., .5), vec2(.028, .13), .02), vec3(.3, .12, .06));
    put(length(q + vec2(0., .64)) - .045, vec3(.95, .65, .12));
  } else if (i == 1) { // shield
    put(length(q) - .29, vec3(.8, .84, .88));
    put(length(q) - .24, vec3(.75, .08, .08));
    put(min(box(q, vec2(.04, .24), 0.), box(q, vec2(.24, .04), 0.)), vec3(1., .85, .5));
    put(length(q) - .075, vec3(.8, .84, .88));
  } else if (i == 2) { // potion
    put(min(length(q + vec2(0., .06)) - .15, box(q - vec2(0., .13), vec2(.05, .09), .01)), vec3(.75, .9, .95));
    put(max(length(q + vec2(0., .06)) - .12, q.y + .02), vec3(.55, .1, .7));
    put(box(q - vec2(0., .23), vec2(.055, .035), .01), vec3(.5, .28, .12));
  } else if (i == 3) { // book
    put(box(q, vec2(.2, .26), .02), vec3(.06, .3, .22));
    put(box(q - vec2(.02, 0.), vec2(.14, .2), .01), vec3(.1, .42, .3));
    put(abs(q.x) + abs(q.y) - .09, vec3(1., .75, .2));
    put(box(q + vec2(.17, 0.), vec2(.012, .26), 0.), vec3(.03, .16, .12));
  } else if (i == 4) { // key
    put(max(length(q - vec2(0., .14)) - .1, .05 - length(q - vec2(0., .14))), vec3(1., .7, .15));
    put(min(box(q + vec2(0., .09), vec2(.024, .15), .0), min(box(q + vec2(-.05, .2), vec2(.05, .02), 0.), box(q + vec2(-.04, .13), vec2(.04, .018), 0.))), vec3(1., .7, .15));
  } else if (i == 5) { // scroll
    put(box(q, vec2(.13, .24), .0), vec3(.96, .86, .62));
    put(min(box(q - vec2(0., .25), vec2(.17, .035), .03), box(q + vec2(0., .25), vec2(.17, .035), .03)), vec3(.72, .5, .25));
    put(max(abs(fract(q.y * 14.) - .5) * .07 - .01, max(abs(q.x) - .09, abs(q.y) - .16)), vec3(.4, .2, .1));
  } else { // dagger
    put(max(box(q - vec2(0., .1), vec2(.04, .2), 0.), abs(q.x) * 1.5 + q.y - .3), vec3(.8, .86, .9));
    put(box(q + vec2(0., .11), vec2(.09, .022), .01), vec3(.2, .25, .4));
    put(box(q + vec2(0., .2), vec2(.025, .08), .02), vec3(.1, .3, .6));
  }
}
vec3 picture(vec2 p) {
  c = vec3(.86, .62, .5) * (1. - .12 * length(p));
  vec4 spots[7];
  // Tidy place, then untidy place
  spots[0] = vec4(-.92, .0, -.55, .1); spots[1] = vec4(-.42, .42, -.7, .32); spots[2] = vec4(.62, .46, .5, .55);
  spots[3] = vec4(.14, .45, .3, .1); spots[4] = vec4(.93, .44, .85, -.2); spots[5] = vec4(-.46, -.35, -.1, -.5);
  spots[6] = vec4(.13, -.37, .72, -.62);
  for (int i = 0; i < 7; i++) {
    float a = (1. - on) * (hash(vec2(float(i), 4.)) - .3) * 4.;
    vec2 at = mix(spots[i].zw, spots[i].xy, on);
    item(i, (p - at) * turn(a));
  }
  // Coins: a tidy block of six, or strewn about
  for (int i = 0; i < 6; i++) {
    float f = float(i);
    vec2 tidy = vec2(.55 + mod(f, 3.) * .19, -.27 - floor(f / 3.) * .19);
    vec2 loose = vec2(-1. + 2. * hash(vec2(f, 7.)), -.85 + 1.6 * hash(vec2(f, 9.)));
    vec2 q = p - mix(loose, tidy, on);
    put(length(q) - .078, vec3(.85, .5, .08));
    put(length(q) - .058, vec3(1., .78, .25));
  }
  return c;
}
`,
  },
});
