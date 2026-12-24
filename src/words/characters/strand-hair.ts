import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Strand hair',
  summary: 'Thousands of single hairs',
  meaning:
    'Hair drawn as separate strands instead of a solid shape or flat strips. Light slides along it, edges are wispy, and it moves naturally.',
  ask: 'Use strand-based hair: many thin individual strands grouped into locks, with a stretched highlight across them and loose flyaway hairs at the edges.',
  right: ['Single hairs visible at the edges', 'A band of shine running across the strands'],
  wrong: ['A smooth helmet shape', 'Flat strips with visible see-through edges'],
  searches: 'hair realistic groom fur strands locks wig helmet hair plastic hair ponytail flyaway cards long',
  confusedWith: ['anisotropy', 'cloth', 'fur', 'feathers'],
  order: 70,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
// Seen from behind. x is across the hair from -1 to 1, y runs from the crown to the tips,
// and z is how far inside the hair this point is.
vec3 hair(vec2 p) {
  float down = .74 - p.y;
  float wide = p.y > .3 ? sqrt(max(0., 1. - pow((p.y - .3) / .46, 2.))) * .44 : .44 + .07 * smoothstep(.3, -.5, p.y);
  float sway = .05 * sin(p.y * 3. + time * 1.4) * smoothstep(.2, -.8, p.y);
  float x = (p.x - sway) / max(wide, .02);
  // Hair starts at a point on the crown and fans out
  float across = x * mix(1., .82, smoothstep(.1, 1., down));
  float tips = -.62 - .1 * cos(x * 1.5) + .12 * abs(x);
  return vec3(across, down + .12 * x * x, min(wide * (1. - abs(x)), p.y - tips));
}
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.5, .62, .6), vec3(.22, .34, .38), length(p - vec2(-.3, .3)) * .7);
  // Shoulders in a sweater, and the neck
  float body = box(p - vec2(0., -.98), vec2(.86 - .12 * smoothstep(-.7, -.4, p.y), .45), .32);
  c = mix(c, vec3(.12, .2, .42) * (.8 + .25 * step(.5, fract(p.y * 24.))) * clamp(.95 - p.x * .3, .5, 1.2), smoothstep(.006, -.006, body));
  c = mix(c, vec3(.62, .36, .25), smoothstep(.006, -.006, length((p - vec2(0., -.44)) * vec2(1., .8)) - .2));
  float ears = length((vec2(abs(p.x) - .44, p.y - .2)) * vec2(1.5, 1.)) - .09;
  c = mix(c, vec3(.72, .42, .3), smoothstep(.006, -.006, ears));
  vec3 h = hair(p);
  vec3 dark = vec3(.05, .014, .006), mid = vec3(.4, .13, .035), light_ = vec3(1., .6, .26);
  if (on < .5) {
    float round_ = sqrt(max(0., 1. - h.x * h.x));
    vec3 lump = mix(dark * 2., mid * 1.15, round_) + light_ * .4 * smoothstep(.2, .0, length((p - vec2(-.15, .5)) * vec2(1., 1.7)) - .02);
    return mix(c, lump, smoothstep(.0, .012, h.z));
  }
  // Locks that weave slightly, then single hairs within them
  float bend = h.x + .05 * sin(h.y * 4. + h.x * 9.) * smoothstep(.2, 1.2, h.y);
  float lock = noise(vec2(bend * 11. + 40., h.y * .9)), strand = noise(vec2(bend * 70. + lock * 5. + 90., h.y * 1.7)) * .5 + noise(vec2(bend * 170. + lock * 8. + 200., h.y * 2.2)) * .5;
  float ragged = h.z - .15 * noise(vec2(bend * 26. + 50., 2.)) * smoothstep(.95, 1.35, h.y) - .05 * strand * smoothstep(.9, 1.3, h.y) - .012 * strand;
  vec3 color = mix(dark, mid * 1.2, smoothstep(.2, .85, strand * .7 + lock * .4)) * (.4 + .75 * sqrt(max(0., 1. - h.x * h.x)));
  float band = exp(-pow((h.y - .3 - .1 * lock) * 7.5, 2.)) + .5 * exp(-pow((h.y - .98 - .12 * lock) * 6., 2.));
  color += light_ * band * smoothstep(.3, .8, strand) * .95 * (1. - .6 * abs(h.x));
  c = mix(c, color, smoothstep(-.002, .01, ragged));
  // Flyaway hairs around the outline
  for (int i = 0; i < 18; i++) {
    float f = float(i), side = i % 2 == 0 ? 1. : -1., from = .75 - 1.15 * hash(vec2(f, 2.)), long_ = .2 + .25 * hash(vec2(f, 3.));
    float part = (from - p.y) / long_;
    if (part < 0. || part > 1. || side * p.x < 0.) continue;
    float out_ = -.012 - .06 * hash(vec2(f, 4.)) * sin(part * 2.6);
    c = mix(c, mid * 1.3, smoothstep(.005, .0015, abs(h.z - out_)) * .85);
  }
  return c;
}
`,
  },
});
