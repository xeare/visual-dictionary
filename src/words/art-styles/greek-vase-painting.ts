import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Greek vase painting',
  summary: 'Black figures on orange clay',
  meaning:
    'The style of ancient Greek pots: people shown from the side as solid black shapes on orange clay, with thin scratched lines for detail and bands of square key patterns above and below.',
  ask: 'Use a Greek black-figure vase style: solid black side-view figures on orange clay, thin scratched clay-colored lines for detail, key-pattern bands above and below. No shading, perspective or extra colors.',
  right: [
    'Only glossy black and orange clay, with small touches of white or dark red',
    'Side-view figures with thin scratched detail lines',
    'Bands of square key pattern framing the scene',
  ],
  wrong: [
    'Black shapes with no scratched lines (that is a silhouette)',
    'Ink on pale paper (that is woodcut)',
    'Shaded bodies or a background with depth',
  ],
  searches:
    'ancient greece pottery amphora urn black figure red orange clay terracotta spartan hoplite warrior meander greek key hercules apotheon hades myth',
  confusedWith: ['silhouette', 'woodcut', 'shadow-puppets', 'illuminated-manuscript'],
  order: 79.5,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
float rod(vec2 p, vec2 a, vec2 b, float r) { return capsule(vec3(p, 0.), vec3(a, 0.), vec3(b, 0.), r); }
// A limb that swells in the middle, like a calf or thigh
float limb(vec2 p, vec2 a, vec2 b, float r0, float r1) {
  vec2 q = p - a, w = b - a;
  float t = clamp(dot(q, w) / dot(w, w), 0., 1.);
  return length(q - w * t) - mix(r0, r1, t) - .012 * sin(t * PI);
}
const vec3 clay = vec3(.78, .25, .055), slip = vec3(.012, .008, .008);
// Black shape; "scratch" is how close the nearest scratched line is
vec3 figure(vec3 c, float d, float scratch, vec3 natural) {
  vec3 color = on > .5 ? mix(slip, clay * 1.05, smoothstep(.0045, .002, scratch)) : natural * (1. - .4 * smoothstep(-.05, 0., d));
  return mix(c, color, smoothstep(.0025, -.0025, d));
}
// The square, folding key pattern
float key(vec2 p) {
  vec2 q = vec2(fract(p.x) * 8., p.y * 7.);
  vec2 i = floor(q);
  if (i.y < 0. || i.y > 6.) return 0.;
  if (i.y > 5.5) return 1.;
  if (i.x < .5) return 1.;
  if (i.y < .5) return i.x < 6.5 ? 1. : 0.;
  if (i.x > 5.5 && i.x < 6.5) return i.y < 4.5 ? 1. : 0.;
  if (i.y > 3.5 && i.y < 4.5) return i.x > 1.5 && i.x < 6.5 ? 1. : 0.;
  if (i.x > 1.5 && i.x < 2.5) return i.y > 1.5 && i.y < 4.5 ? 1. : 0.;
  return i.y > 1.5 && i.y < 2.5 && i.x > 1.5 && i.x < 4.5 ? 1. : 0.;
}
vec3 picture(vec2 p) {
  // The belly of a pot: wide in the middle, narrower above and below
  float wide = 1.2 - .3 * p.y * p.y - .1 * smoothstep(.3, 1.1, p.y);
  float round_ = p.x / wide;
  vec3 room = mix(vec3(.42, .4, .37), vec3(.24, .23, .22), p.y * .5 + .5);
  float bend_ = asin(clamp(round_, -1., 1.)) / 1.57;
  vec2 q = vec2(bend_ * 1.36, p.y - .05 * (1. - round_ * round_) + .05);
  vec3 body = mix(vec3(.75, .72, .66), clay * (.86 + .22 * fbm(q * 5.)) * (.95 + .1 * noise(q * 90.)), on), c = body;
  vec3 paint_ = mix(vec3(.4, .5, .58), slip, on);
  // Dark shoulders and foot, with bands of pattern
  float high = q.y - .73, low = -.71 - q.y;
  if (high > 0.) {
    c = mix(paint_, body, on * key(vec2(q.x * 5.5, high / .15)));
    if (high > .165) c = body;
    if (high > .185) c = paint_;
    if (on > .5 && high > .165 && high < .3) {
      vec2 t = vec2(fract(q.x * 13.) - .5, (high - .2) / .1);
      c = high > .185 && abs(t.x) < .32 * sqrt(clamp(1. - t.y, 0., 1.)) ? slip : body;
    }
    if (high > .3) c = paint_;
  } else if (low > 0.) {
    c = mix(paint_, body, on * key(vec2(q.x * 5.5, 1. - low / .15)));
    if (low > .165) c = body;
    if (low > .185) c = paint_;
  }
  if (abs(high + .012) < .005 || abs(low + .012) < .005) c = paint_;
  // Two warriors, mirror images, stepping toward each other
  if (high < -.02 && low < -.015) {
    float mirror = q.x < 0. ? 1. : -1.;
    vec2 h = vec2(abs(q.x) * -1. + .58, q.y + .69);
    float sway = .012 * sin(time * 1.4);
    vec3 skin = vec3(.62, .34, .2), bronze = vec3(.6, .38, .12), red = vec3(.5, .06, .05);
    // Spear behind the arm, raised above the shoulder
    vec2 s0 = vec2(-.42, 1.12), s1 = vec2(.5, 1.0 + sway);
    c = figure(c, rod(h, s0, s1, .009), 1., vec3(.3, .18, .08));
    vec2 tip = h - s1;
    c = figure(c, (abs(tip.y) * 2.4 + abs(tip.x - .03) - .06) * .4, abs(tip.y), vec3(.6));
    // Legs: back one straight, front one bent
    float back = min(limb(h, vec2(-.06, .56), vec2(-.2, .3), .068, .042), limb(h, vec2(-.2, .3), vec2(-.31, .045), .045, .022));
    back = min(back, rod(h, vec2(-.31, .025), vec2(-.2, .012), .016));
    c = figure(c, back, min(abs(length(h - vec2(-.2, .3)) - .035), abs(length(h - vec2(-.36, .18)) - .1)), skin);
    float front = min(limb(h, vec2(.03, .56), vec2(.17, .36), .07, .045), limb(h, vec2(.17, .36), vec2(.12, .045), .046, .022));
    front = min(front, rod(h, vec2(.12, .025), vec2(.235, .012), .016));
    c = figure(c, front, min(abs(length(h - vec2(.165, .35)) - .035), abs(length(h - vec2(.05, .2)) - .1)), skin);
    // Pleated skirt and body
    float skirt = max(abs(h.x + .01) - .105 - .28 * (.66 - h.y), abs(h.y - .59) - .085 - .008 * sin(h.x * 90.));
    c = figure(c, skirt, min(abs(fract(h.x * 22. / (1. + 1.8 * (.68 - h.y))) - .5) / 22., abs(h.y - .53)), red);
    float chest = blend(limb(h, vec2(-.01, .68), vec2(-.01, .92), .085, .115), limb(h, vec2(-.1, .95), vec2(.08, .95), .05, .05), .06);
    c = figure(c, chest, min(abs(h.y - .68), min(abs(length(h - vec2(.02, .93)) - .07), abs(h.x + .1 + .3 * (h.y - .8)))), bronze);
    // Raised arm with the spear
    float arm = min(limb(h, vec2(-.1, .97), vec2(-.25, 1.02), .042, .034), limb(h, vec2(-.25, 1.02), vec2(-.15, 1.09), .034, .024));
    c = figure(c, min(arm, length(h - vec2(-.145, 1.087)) - .03), abs(length(h - vec2(-.1, .97)) - .055), skin);
    // Head: helmet with a nose guard, and a tall horsehair crest
    vec2 k = h - vec2(.03, 1.13);
    float crest = max(abs(length(k - vec2(-.03, -.02)) - .155) - .034, -k.y * .8 + k.x * .9 - .05);
    crest = max(crest, k.x - .12);
    crest = min(crest, limb(k, vec2(-.185, -.03), vec2(-.2, -.15), .03, .012));
    float a = atan(k.y + .02, k.x + .03);
    c = figure(c, crest, min(abs(fract(a * 7.) - .5) / 7. * .15, abs(length(k - vec2(-.03, -.02)) - .13)), red);
    float helm = blend(length((k - vec2(-.01, .01)) * vec2(.95, 1.)) - .09, limb(k, vec2(-.04, -.02), vec2(-.05, -.1), .05, .045), .04);
    helm = min(helm, limb(k, vec2(.045, -.02), vec2(.05, -.095), .032, .012));
    helm = min(helm, limb(k, vec2(.07, .03), vec2(.092, -.04), .012, .008));
    float eye = length((k - vec2(.045, .008)) * vec2(1., 1.9)) - .019;
    c = figure(c, helm, min(abs(eye), min(abs(length(k - vec2(-.03, -.03)) - .1), max(abs(k.x - .012 - .1 * k.y), k.y + .02))), bronze);
    // Round shield, seen from the front, with an emblem
    vec2 g = h - vec2(.13, .8);
    float out_ = length(g), disc = out_ - .205;
    vec3 emblem = vec3(.85, .8, .7);
    c = figure(c, disc, min(abs(out_ - .178), abs(out_ - .165)), bronze * 1.2);
    float ga = atan(g.y, g.x) + (mirror > 0. ? 0. : .3), badge;
    if (mirror > 0.) badge = out_ - .055 - .06 * pow(abs(cos(ga * 4.)), 2.);
    else {
      // Three bent legs, a real shield emblem
      float slice = 2. * PI / 3.;
      ga = mod(ga + .5, slice) - slice * .5;
      vec2 m = vec2(cos(ga), sin(ga)) * out_;
      badge = min(limb(m, vec2(.0), vec2(.08, .03), .02, .014), limb(m, vec2(.08, .03), vec2(.1, -.05), .012, .008));
    }
    c = mix(c, mix(red, mirror > 0. ? emblem : vec3(.42, .035, .03), on), smoothstep(.002, -.002, badge));
  }
  // The pot is round and slightly shiny; hairline cracks show its age
  float edge = sqrt(max(1. - round_ * round_, 0.));
  c *= .32 + .78 * pow(edge, .8) * (1. - .18 * round_);
  c += .16 * exp(-pow((round_ + .52) / .07, 2.)) * smoothstep(-.9, .5, p.y) * (.6 + .4 * noise(p * 20.));
  float crack = abs(noise(q * 3.2 + 2.) - .5 + .06 * noise(q * 20.) - .03);
  c *= 1. - on * .35 * smoothstep(.006, .001, crack) * step(.5, noise(q * 1.3 + 9.));
  return mix(c, room * mix(.55, 1., smoothstep(0., .25, abs(p.x) - wide)), smoothstep(-.002, .003, abs(p.x) - wide));
}
`,
  },
});
