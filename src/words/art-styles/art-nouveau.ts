import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Art nouveau',
  summary: 'Flowing plant curves, ornate halo frame',
  meaning:
    'The decorative poster style of around 1900. Long, curling lines copied from stems and flowers, muted flat colors, a heavy outline around figures, and an ornamental ring or frame behind them.',
  ask: 'Use an art nouveau poster style: thick flowing contour around the figure with thin lines inside, flat muted gold, sage and rose, a patterned halo behind the head and curling flower-stem borders. No straight geometry.',
  right: [
    'Long whiplash curves of stems and flowers in the border',
    'A patterned circle behind the head, like a halo',
    'Thick outer outline, thin inner lines, muted colors',
  ],
  wrong: [
    'Straight lines, zigzags and sunbursts (that is art deco)',
    'Landscape with woodblock grain (that is ukiyo-e)',
    'Bright, shiny or strongly shaded colors',
  ],
  searches:
    'mucha alphonse poster ornate floral decorative flowers vines curls whiplash belle epoque 1900 tarot card halo ornamental elegant lily jugendstil',
  confusedWith: ['art-deco', 'ukiyo-e', 'stained-glass', 'illuminated-manuscript', 'filigree'],
  order: 77,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: { sunFrom: [4.6, 5, 5.4], sun: 2.6, ambient: 1.5 },
    look: {
      surface: 'toon',
      outline: 0.022,
      effect: {
        depth: true,
        glsl: /* glsl */ `
const vec3 inkColor = vec3(.23, .13, .09);
float line(float d, float w) { return smoothstep(w + .0022, w - .0006, abs(d)); }
float mine(vec2 uv) { return step(distanceAt(uv), 7.9) * solid(uv) * step(.0, uv.y); }
vec2 spin(vec2 p, float a) { return mat2(cos(a), -sin(a), sin(a), cos(a)) * p; }
// A flower seen from above: petals around a middle
vec3 bloom_(vec3 c, vec2 p, float size, vec3 petal) {
  float out_ = length(p) / size, a = atan(p.y, p.x);
  float edge = .72 + .28 * abs(cos(a * 2.5)), d = (out_ - edge) * size;
  c = mix(c, mix(petal * .72, petal, smoothstep(.2, .8, out_)), smoothstep(.002, -.002, d));
  c = mix(c, inkColor, line(d, .0035));
  c = mix(c, inkColor, .7 * line(sin(a * 2.5) * out_ * size * .5, .0012) * step(out_, edge) * step(.3, out_));
  c = mix(c, vec3(.9, .68, .25), smoothstep(.002, -.002, length(p) - size * .24));
  return mix(c, inkColor, line(length(p) - size * .24, .0025));
}
vec3 leaf(vec3 c, vec2 p, float size, vec3 color) {
  float d = max(length(p - vec2(size * .5, size * .55)), length(p - vec2(size * .5, -size * .55))) - size * .74;
  c = mix(c, color, smoothstep(.002, -.002, d));
  c = mix(c, inkColor, line(d, .003));
  return mix(c, inkColor, line(p.y, .0014) * step(d, 0.));
}
vec3 effect(vec2 uv) {
  vec2 p = even(uv), head = vec2(aspect * .455, .6);
  vec3 cream = vec3(.95, .88, .72), gold = vec3(.86, .66, .32), sage = vec3(.55, .63, .47), rose = vec3(.82, .47, .4);
  // Behind the figure: cream, long hair-like curves, and the ring
  vec3 c = mix(vec3(.72, .77, .64), cream, uv.y);
  float flow = p.y * 9. + 1.6 * sin(p.x * 5. + p.y * 3.) + .9 * sin(p.x * 11. - p.y * 4.);
  c = mix(c, inkColor, .28 * line((fract(flow) - .5) * .09, .0016));
  vec2 q = p - head;
  float out_ = length(q), a = atan(q.y, q.x);
  const float inner = .255, outer = .372;
  if (out_ < outer) {
    c = mix(vec3(.93, .79, .52), vec3(.97, .91, .74), smoothstep(.1, .25, out_));
    if (out_ > inner) {
      c = vec3(.45, .56, .52);
      // Medallions around the ring, with small diamonds between
      float slice = 6.2831853 / 18., b = mod(a, slice) - slice * .5;
      vec2 m = vec2(sin(b), cos(b)) * out_ - vec2(0., (inner + outer) * .5);
      float round_ = length(m) - .041;
      c = mix(c, gold, smoothstep(.002, -.002, round_));
      c = mix(c, inkColor, line(round_, .0025));
      float star = length(m) - .012 - .014 * abs(cos(atan(m.y, m.x) * 2.));
      c = mix(c, rose, smoothstep(.002, -.002, star));
      c = mix(c, inkColor, line(star, .0014));
      float b2 = mod(a + slice * .5, slice) - slice * .5;
      vec2 n = vec2(sin(b2), cos(b2)) * out_ - vec2(0., (inner + outer) * .5);
      float gem = abs(n.x) * 1.6 + abs(n.y) - .03;
      c = mix(c, cream, smoothstep(.002, -.002, gem));
      c = mix(c, inkColor, line(gem, .0016));
    }
  }
  c = mix(c, gold, smoothstep(.002, -.002, abs(out_ - inner) - .009));
  c = mix(c, gold, smoothstep(.002, -.002, abs(out_ - outer) - .012));
  c = mix(c, inkColor, max(line(abs(out_ - inner) - .009, .002), line(abs(out_ - outer) - .012, .003)));
  // The figure: two flat tones in muted colors
  if (mine(uv) > .5) {
    vec3 s = screen(scene(uv));
    float light = dot(s, vec3(.3, .59, .11));
    vec3 muted = mix(vec3(light), s, .62) * vec3(1.1, 1.02, .88) + vec3(.09, .07, .04);
    if (s.b > s.r * 1.15) muted = mix(vec3(.3, .43, .42), vec3(.45, .58, .54), smoothstep(.18, .3, light));
    else if (s.r > .55 && s.b < s.r * .5) muted = mix(vec3(.74, .48, .2), vec3(.89, .67, .32), smoothstep(.4, .65, light));
    else if (s.r > s.g * 1.3 && light < .45) muted = mix(vec3(.5, .24, .17), vec3(.7, .37, .26), smoothstep(.14, .3, light));
    c = light < .07 ? inkColor : muted;
  }
  // One heavy contour around the whole figure
  float touch = 0.;
  for (int i = 0; i < 12; i++) {
    float t = float(i) * .5236;
    touch += mine(uv + vec2(cos(t) / aspect, sin(t)) * .0095);
  }
  if (touch > .5 && mine(uv) < .5) c = inkColor;
  // Side borders: stems that sway, with leaves and lilies
  for (int s = 0; s < 2; s++) {
    vec2 e = s == 0 ? p : vec2(aspect - p.x, p.y);
    float w = .135;
    if (e.x < w) {
      c = mix(vec3(.9, .82, .62), vec3(.8, .72, .5), smoothstep(.0, .13, e.x));
      float sway = .068 + .034 * sin(e.y * 12.5 + float(s));
      float sway2 = .068 - .034 * sin(e.y * 12.5 + float(s));
      c = mix(c, sage * .8, smoothstep(.007, .005, abs(e.x - sway2)));
      c = mix(c, inkColor, line(abs(e.x - sway2) - .006, .0014));
      for (int i = 0; i < 5; i++) {
        float y = .06 + float(i) * .2513 - float(s) * .08;
        vec2 l = e - vec2(.068, y);
        c = leaf(c, spin(l, 1.0), .085, sage);
        c = leaf(c, spin(vec2(-l.x, l.y), 1.0), .085, sage * .88);
        c = bloom_(c, e - vec2(.068, y + .126), .05, mod(float(i + s), 2.) < .5 ? rose : vec3(.93, .8, .66));
      }
      c = mix(c, sage, smoothstep(.007, .005, abs(e.x - sway)) * step(abs(fract((e.y - .06 + float(s) * .08) / .2513) - .5), .25));
    }
    c = mix(c, gold, smoothstep(.002, -.002, abs(e.x - w) - .007));
    c = mix(c, inkColor, line(abs(e.x - w) - .007, .002));
  }
  // Arched top corners
  vec2 k = vec2(min(p.x, aspect - p.x) - .142, 1. - p.y);
  float arch = length((k - vec2(.36, .36)) / .36) - 1.;
  if (k.x > 0. && k.x < .36 && k.y < .36 && arch > 0.) {
    c = gold;
    float curl = length(k - vec2(.062, .062)), ca = atan(k.y - .062, k.x - .062);
    c = mix(c, inkColor, line((fract(curl * 26. - ca / 6.2831853) - .5) / 26., .003) * step(curl, .06));
    c = mix(c, inkColor, line(arch * .36, .004));
  }
  vec2 rim = min(p, vec2(aspect, 1.) - p);
  c = mix(c, inkColor, step(min(rim.x, rim.y), .007));
  return c * (.94 + .1 * noise(p * 130.));
}`,
      },
    },
    camera: { from: [1.2, 1.9, 6.7], at: [0.03, 1.18, 0], height: 2.05, width: 2.75 },
  },
});
