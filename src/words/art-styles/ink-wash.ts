import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Ink wash',
  summary: 'Black ink washes on paper',
  meaning:
    'Shades of black and gray ink bleed softly into warm paper, paired with bold, uneven brush outlines and bare paper highlights. Like traditional East Asian sumi-e paintings.',
  ask: 'Use an ink wash (sumi-e) style: monochrome black-to-gray washes bleeding softly into warm paper, uneven calligraphic brush outlines, and bare paper highlights, with no full color or crisp hatch lines.',
  right: [
    'Layered black and gray ink washes',
    'Uneven calligraphic brush outlines',
    'Warm paper showing through highlights',
  ],
  wrong: [
    'Multi-colored washes (that is watercolor)',
    'Thick opaque color strokes (that is painterly)',
    'Crisp parallel shadow lines (that is hatching)',
  ],
  searches:
    'sumi-e sumie calligraphy brush bamboo monochrome black white charcoal wash rice paper okami chinese japanese eastern painting',
  confusedWith: ['watercolor', 'painterly', 'hatching', 'ukiyo-e'],
  order: 75,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
float peak(float x, float at, float wide, float high) { return high * exp(-pow(abs(x - at) / wide, 1.5)); }
float ridge(float x, float layer) {
  if (layer < .5) return -.12 + peak(x, -.25, .3, .62) + peak(x, .22, .2, .4) + peak(x, .95, .3, .5);
  if (layer < 1.5) return -.32 + peak(x, .62, .2, .98) + peak(x, .98, .17, .62) + peak(x, .32, .15, .42);
  return -.52 + peak(x, 1.2, .34, .5) + peak(x, .72, .24, .18);
}
// One press of the brush: thin, wide, thin. Returns cover; y of the result runs across it.
vec2 dab(vec2 p, vec2 a, float angle, float len, float wide) {
  vec2 q = (p - a) * turn(angle);
  float t = q.x / len, w = wide * pow(max(sin(PI * pow(clamp(t, 0., 1.), .62)), 0.), .8);
  return vec2(smoothstep(w, w * .72, abs(q.y)) * step(0., t) * step(t, 1.), q.y / wide);
}
vec3 picture(vec2 p) {
  bool ink_ = on > .5;
  float tooth = noise(p * 95.) * .55 + noise(p * vec2(30., 170.)) * .45;
  vec2 q = p;
  if (ink_) q += (vec2(fbm(p * 5.), fbm(p * 5. + 9.)) - .5) * .05;
  float ink = 0.;
  vec3 plain = mix(vec3(.72, .86, .93), vec3(.2, .48, .78), smoothstep(-.3, 1., p.y));
  // Mountains: wet black along the ridge, washed away to nothing at the foot
  for (int i = 0; i < 3; i++) {
    float k = float(i), top = ridge(q.x, k);
    if (ink_) top += (fbm(vec2(p.x * 7. + k * 9., k)) - .5) * .11;
    float below = top - q.y;
    plain = mix(plain, mix(vec3(.34, .56, .62), vec3(.09, .3, .2), k * .5) * (1. + .25 * p.y), smoothstep(-.004, .004, below));
    float strong = .3 + .27 * k;
    float wash = smoothstep(-.012, .012, below) * exp(-max(below, 0.) * (2.6 + .8 * k));
    // Rock face: slanted dry strokes
    float rock = fbm(vec2(q.x * 15. + q.y * 6., q.y * 4.5 - q.x * 2. + k * 4.));
    wash *= .5 + 1.05 * smoothstep(.3, .62, rock);
    wash += .55 * smoothstep(.022, .002, abs(below - .008)) * smoothstep(.36, .55, fbm(vec2(p.x * 6. + k * 3., 4.)));
    ink = mix(ink, 0., .8 * smoothstep(0., .02, below)) + strong * wash;
  }
  // Drifting mist
  if (ink_) ink *= 1. - .85 * smoothstep(.46, .66, fbm(vec2(p.x * 1.3 - time * .05, p.y * 4.5 + 2.))) * smoothstep(.45, -.1, p.y);
  // Water
  float shore = smoothstep(-.5, -.54, p.y);
  plain = mix(plain, mix(vec3(.12, .36, .5), vec3(.45, .7, .78), smoothstep(-1., -.5, p.y)), shore);
  ink *= 1. - .92 * shore;
  float ripple = noise(vec2(p.x * 3. + floor(p.y * 26.) * 5. - time * .1, floor(p.y * 26.)));
  ink += shore * .32 * smoothstep(.7, .82, ripple) * smoothstep(.35, .1, abs(fract(p.y * 26.) - .5)) * smoothstep(.3, .6, tooth);
  // A boat and the man in it
  vec2 b = p - vec2(.38 + .015 * sin(time * .7), -.66 + .006 * sin(time * 1.3));
  float hull = abs(b.y - .5 * b.x * b.x + .012) - .024 * smoothstep(.24, .1, abs(b.x));
  hull = smoothstep(.005, -.005, max(hull, abs(b.x) - .24));
  float man = smoothstep(.006, -.006, max(abs(b.x + .05) - .035 + .3 * (b.y - .06), abs(b.y - .055) - .05));
  float hat = smoothstep(.006, -.006, max(abs(b.x + .05) - .065 + 1.3 * (b.y - .105), .105 - b.y));
  float pole = smoothstep(.0055, .002, abs(b.y - .07 - .55 * (b.x + .03))) * step(-.03, b.x) * step(b.x, .27);
  plain = mix(plain, vec3(.3, .14, .06), max(hull, pole));
  plain = mix(plain, vec3(.62, .14, .1), man);
  plain = mix(plain, vec3(.85, .66, .3), hat);
  ink = max(ink, max(max(hull * .92, man * .7), max(hat * .95, pole * .8)));
  // Bamboo in front, one stroke for every joint and every leaf
  for (int s = 0; s < 3; s++) {
    float k = float(s), sway = .012 * sin(time * .9 + k) * (p.y + 1.);
    float mid = -1.02 + .19 * k + .07 * p.y * (k - .6) + .05 * p.y * p.y - sway;
    float wide = .042 - .009 * k, off = (p.x - mid) / wide, joint = p.y * 2.4 + k * .37, part = fract(joint);
    float body = smoothstep(1., .86, abs(off) - .16 * smoothstep(.1, 0., min(part, 1. - part))) * smoothstep(.0, .025, min(part, 1. - part) - .012);
    plain = mix(plain, vec3(.2, .46, .12) * (1.25 - .5 * off * off), body);
    // Dry hairs of the brush leave the paper bare down the middle
    float dry = smoothstep(.25, .75, noise(vec2(off * 5. + k * 7., p.y * 1.6 + floor(joint) * 3.)));
    ink = mix(ink, (.86 - .2 * k) * mix(.45 + .5 * abs(off), 1., dry), body);
    ink = max(ink, .95 * smoothstep(.02, .008, abs(min(part, 1. - part) - .012)) * step(abs(off), 1.15) * smoothstep(1.3, .8, abs(off)));
  }
  for (int i = 0; i < 26; i++) {
    float k = float(i), bunch = floor(k / 4.4), r = hash(vec2(k, 3.1)), sway = .05 * sin(time * 1.1 + bunch);
    vec2 root = vec2(-.93 + .42 * hash(vec2(bunch, 1.3)) - .1 * step(3., bunch), .92 - .235 * bunch);
    float angle = -.42 - .42 * (k - bunch * 4.4 - 2.) + .3 * (r - .5) + sway;
    vec2 leaf = dab(p, root, -angle * 1.0, .24 + .2 * r, .03 + .014 * hash(vec2(k, 8.)));
    plain = mix(plain, vec3(.16, .42, .08) * (.8 + .5 * r), leaf.x);
    float dry = smoothstep(.15, .5, noise(vec2(leaf.y * 5. + k * 9., p.x * 7.)) + .25);
    ink = mix(ink, (.62 + .36 * r) * dry, leaf.x);
  }
  if (!ink_) return plain;
  ink *= .86 + .28 * tooth;
  vec3 paper = vec3(.86, .8, .67) * (.93 + .09 * tooth) * (.96 + .08 * fbm(p * 2.));
  vec3 c = mix(paper, vec3(.012, .012, .016), clamp(1. - exp(-ink * 3.3), 0., .97));
  // The painter's red seal
  vec2 z = p - vec2(.98, -.8);
  float seal = box(z, vec2(.062, .075), .012) + (noise(p * 60.) - .5) * .012;
  float cut = min(abs(z.x) - .006, min(abs(z.y - .025) - .006, max(abs(z.y + .03) - .006, z.x)));
  c = mix(c, vec3(.55, .035, .02), smoothstep(.004, -.004, seal) * smoothstep(0., .004, cut) * (.75 + .3 * tooth));
  return c;
}
`,
  },
});
