import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Illuminated manuscript',
  summary: 'Medieval page with gold and vines',
  meaning:
    'The look of hand-made medieval books: flat, slightly odd figures in dark ink outline on yellowed parchment, a large decorated first letter, curling vine borders and shapes filled with real shining gold.',
  ask: 'Use an illuminated manuscript style: aged parchment, flat ink-outlined figures in red, blue and green, no perspective or shadows, a large decorated initial, vine borders and raised gold leaf that catches light.',
  right: [
    'Shining gold inside letters, halos and leaves',
    'Vines with leaves climbing around the text',
    'Flat figures with ink outlines and no real perspective',
  ],
  wrong: [
    'Graceful poster figures with a halo ring (that is art nouveau)',
    'Realistic light, depth or shadows',
    'Clean white paper with modern letters',
  ],
  searches:
    'medieval middle ages monk book of kells parchment gold leaf knight snail marginalia pentiment inkulinati calligraphy bestiary old book scroll vellum gothic letters',
  confusedWith: ['art-nouveau', 'ukiyo-e', 'greek-vase-painting'],
  order: 79,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
float rod(vec2 p, vec2 a, vec2 b, float r) { return capsule(vec3(p, 0.), vec3(a, 0.), vec3(b, 0.), r); }
const vec3 inkColor = vec3(.06, .025, .015);
// Grain at this pixel, worked out once because every shape uses it
float worn, pen, blot, dents;
void readGrain(vec2 p) {
  worn = .8 + .3 * noise(p * 26.) + .12 * noise(p * 110.);
  pen = .0045 + .0025 * noise(p * 16.);
  blot = .75 + .25 * noise(p * 60.);
  // Hammered gold has small dents
  dents = noise(p * 38.) * .6 + noise(p * 90.) * .4;
}
// A flat painted shape with a pen outline
vec3 draw_(vec3 c, vec2 p, float d, vec3 color) {
  if (on < .5) return mix(c, color, smoothstep(.0025, -.0025, d));
  c = mix(c, color * worn, smoothstep(.0025, -.0025, d));
  return mix(c, inkColor, smoothstep(pen + .002, pen - .001, abs(d)) * blot);
}
vec3 leafGold(vec2 p) {
  if (on < .5) return vec3(.72, .6, .3);
  // A gleam slides across
  float gleam = pow(.5 + .5 * sin(p.x * 3.2 - p.y * 4.4 + dents * 2.6 + time * .7), 3.);
  return mix(vec3(.55, .26, .03), vec3(1.1, .74, .2), .3 + .4 * dents) + vec3(.75, .62, .35) * gleam;
}
// A climbing stem with three-part leaves; y runs along it
vec3 vine(vec3 c, vec2 p, vec2 q, float seed) {
  float sway = .035 * sin(q.y * 15. + seed);
  c = draw_(c, p, abs(q.x - sway) - .007, vec3(.05, .16, .3));
  float id = floor(q.y / .21), y = (fract(q.y / .21) - .5) * .21, way = mod(id, 2.) < .5 ? 1. : -1.;
  float curl = .035 * sin((id + .5) * .21 * 15. + seed);
  vec2 l = vec2((q.x - curl) * way - .042, y);
  float d = min(length(l) - .021, min(length(l - vec2(.024, .02)) - .017, length(l - vec2(.024, -.02)) - .017));
  float kind = mod(id + seed, 3.);
  c = draw_(c, p, rod(l, vec2(-.045, 0.), vec2(0.), .003), vec3(.05, .16, .3));
  c = draw_(c, p, d, kind < .5 ? leafGold(p) : kind < 1.5 ? vec3(.52, .045, .03) : vec3(.05, .26, .11));
  vec2 m = vec2((q.x - curl) * -way - .04, y - .02);
  return draw_(c, p, length(m) - .013, leafGold(p));
}
vec3 picture(vec2 p) {
  readGrain(p);
  vec3 c = mix(vec3(.9), vec3(.78, .62, .38) * (.78 + .32 * fbm(p * 2.6)) * (.93 + .1 * noise(p * 80.)), on);
  c *= mix(1., mix(.5, 1., smoothstep(0., .3, min(aspect - abs(p.x), 1. - abs(p.y)) + .1 * noise(p * 5.))), on);
  // Borders
  if (on > .5) {
    vec3 at = p.x < -aspect + .2 ? vec3(p.x + aspect - .105, p.y, 0.) : p.x > aspect - .2 ? vec3(p.x - aspect + .105, p.y + .1, 2.) : vec3(p.y - .895, p.x, 1.);
    if (abs(at.x) < .105) c = vine(c, p, at.xy, at.z);
  }
  // Rows of dense black letters
  float left = -aspect + .25, right = aspect - .25;
  for (int i = 0; i < 4; i++) {
    float y = .66 - float(i) * .165, from = left + .62;
    vec2 q = p - vec2(from, y);
    if (abs(q.y) < .075 && q.x > 0. && p.x < right) {
      float n = q.x / .034, id = floor(n), f = fract(n) - .5, r = hash(vec2(id, float(i))), gap = step(.84, hash(vec2(id, float(i) + 9.)));
      float tall = r > .8 ? .068 : .042, low = r < .12 ? -.066 : -.036;
      float stroke = max(abs(f + (on > .5 ? 0. : 0.)) * .034 - .0068, max(q.y - tall, low - q.y));
      vec2 foot = abs(vec2(f * .034 - .004, abs(q.y - .003) - .034));
      stroke = min(stroke, (foot.x + foot.y - .0135) * .7);
      vec3 letter = i == 0 && on > .5 ? vec3(.5, .035, .02) : mix(vec3(.25), inkColor * 1.3, on);
      if (gap < .5) c = mix(c, letter, smoothstep(.002, -.002, stroke) * (.8 + .2 * noise(p * 50.)));
    }
  }
  // The big first letter: a gold D on a blue and red field
  vec2 q = p - vec2(left + .27, .42);
  float field = box(q, vec2(.265, .3), .01);
  if (on > .5) c = draw_(c, p, field - .022, leafGold(p));
  c = draw_(c, p, field, mix(vec3(.82), vec3(.025, .09, .32), on));
  float hole = length((q - vec2(.0, 0.)) * vec2(1.05, .95)) - .13;
  if (on > .5) {
    // White pen curls on the field
    float a = atan(q.y, q.x), curl = abs(fract(length(q) * 13. - a * 6. / (2. * PI) * .5) - .5) / 13.;
    c = mix(c, vec3(.75, .78, .85), .7 * smoothstep(.006, .003, curl) * step(field, -.02));
  }
  float letter = max(length((q - vec2(-.02, 0.)) * vec2(.98, .9)) - .222, -hole);
  letter = min(letter, box(q - vec2(-.16, 0.), vec2(.045, .245), .0));
  letter = max(letter, -hole);
  c = draw_(c, p, letter, mix(vec3(.3), leafGold(p), on));
  c = draw_(c, p, hole, mix(vec3(.82), vec3(.45, .035, .03), on));
  if (on > .5) {
    float a = atan(q.y, q.x);
    float star = length(q) - .055 - .038 * cos(a * 6. + time * .0);
    c = draw_(c, p, star, leafGold(p + .3));
    c = draw_(c, p, length(q) - .026, vec3(.03, .12, .35));
  }
  // Below: a knight charges a giant snail, a favorite joke of medieval artists
  float ground = p.y + .8 - .02 * sin(p.x * 9.);
  float strip = max(ground, abs(p.x) - aspect + .24);
  c = draw_(c, p, max(strip, -.1 - ground), mix(vec3(.4, .55, .3), vec3(.09, .27, .09), on));
  if (on > .5) for (int i = 0; i < 5; i++) {
    vec2 g = p - vec2(-.72 + float(i) * .37, -.79);
    c = draw_(c, p, min(rod(g, vec2(0.), vec2(-.02, .06), .003), rod(g, vec2(0.), vec2(.018, .075), .003)), vec3(.07, .25, .08));
    c = draw_(c, p, length(g - vec2(.018, .085)) - .013, i == 1 || i == 3 ? vec3(.55, .05, .04) : leafGold(p));
  }
  q = p - vec2(-.44, -.79);
  float hop = .012 * abs(sin(time * 3.));
  q.y -= hop;
  vec3 mail = mix(vec3(.55, .58, .62), vec3(.4, .42, .44), on), tunic = mix(vec3(.75, .3, .26), vec3(.55, .04, .03), on);
  c = draw_(c, p, rod(q, vec2(-.05, .3), vec2(-.12, .04), .036), mail);
  c = draw_(c, p, rod(q, vec2(-.12, .02), vec2(-.05, .012), .02), mail * .7);
  c = draw_(c, p, rod(q, vec2(.04, .3), vec2(.1, .16), .038), mail);
  c = draw_(c, p, rod(q, vec2(.1, .16), vec2(.09, .03), .03), mail);
  c = draw_(c, p, rod(q, vec2(.09, .015), vec2(.16, .012), .02), mail * .7);
  float coat = max(abs(q.x) - .1 - .12 * max(.34 - q.y, 0.), abs(q.y - .37) - .17);
  c = draw_(c, p, coat, tunic);
  c = draw_(c, p, box(q - vec2(.0, .33), vec2(.105, .014), 0.), leafGold(p));
  c = draw_(c, p, box(q - vec2(.01, .64), vec2(.085, .1), .045), mail * 1.25);
  c = mix(c, inkColor, smoothstep(.002, -.002, min(box(q - vec2(.055, .66), vec2(.04, .008), 0.), min(length(q - vec2(.03, .61)) - .006, min(length(q - vec2(.055, .61)) - .006, length(q - vec2(.043, .585)) - .006)))));
  c = draw_(c, p, length((q - vec2(-.045, .8)) * turn(.5) * vec2(1., 2.2)) - .075, tunic);
  // Lance, with a pennant
  vec2 l0 = vec2(-.22, .37), l1 = vec2(.62, .43);
  c = draw_(c, p, rod(q, l0, l1, .011), mix(vec3(.6, .45, .3), vec3(.38, .2, .07), on));
  c = draw_(c, p, max(abs(q.y - .433 - .0) - .032 * (.71 - q.x) / .09, max(q.x - .71, .62 - q.x)), mail * 1.3);
  c = draw_(c, p, max(max(abs(q.y - .37 + .015 * sin(q.x * 30. - time * 3.)) - .045, .4 - q.x), q.x - .57 + .06 * step(abs(q.y - .37), .02)), vec3(.04, .12, .36));
  c = draw_(c, p, rod(q, vec2(-.03, .48), vec2(.09, .4), .035), mail);
  c = draw_(c, p, length(q - vec2(.11, .395)) - .03, mail * 1.3);
  float shield = max(length(q - vec2(-.15, .43)) - .2, length(q - vec2(.07, .43)) - .2);
  shield = max(shield, q.y - .5);
  c = draw_(c, p, shield, leafGold(p));
  c = draw_(c, p, max(min(abs(q.x + .04) - .014, abs(q.y - .42) - .014), shield + .012), tunic);
  // The snail
  q = p - vec2(.6, -.79);
  float slug = blend(rod(q, vec2(-.16, .045), vec2(.27, .02), .042), rod(q, vec2(-.16, .06), vec2(-.23, .26), .042), .1);
  slug = min(slug, min(rod(q, vec2(-.22, .29), vec2(-.19, .41), .009), rod(q, vec2(-.25, .29), vec2(-.29, .4), .009)));
  slug = min(slug, min(length(q - vec2(-.19, .42)) - .018, length(q - vec2(-.29, .41)) - .018));
  c = draw_(c, p, slug, mix(vec3(.75, .68, .5), vec3(.58, .42, .2), on));
  c = mix(c, inkColor, smoothstep(.002, -.002, min(length(q - vec2(-.255, .27)) - .009, rod(q, vec2(-.272, .225), vec2(-.245, .215), .003))));
  vec2 s = q - vec2(.05, .24);
  float shell = length(s * vec2(1., .97)) - .2;
  c = draw_(c, p, shell, mix(vec3(.45, .55, .7), vec3(.05, .15, .38), on));
  float wind = atan(s.y, s.x) / (2. * PI), arm = abs(fract(length(s) / .068 - wind) - .5) * .068;
  if (shell < -.008) c = on > .5 ? draw_(c, p, arm - .011, leafGold(p)) : mix(c, vec3(.8), smoothstep(.012, .009, arm));
  return c;
}
`,
  },
});
