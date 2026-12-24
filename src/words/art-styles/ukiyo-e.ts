import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Ukiyo-e',
  summary: 'Flat woodblock colors, flowing ink outlines',
  meaning:
    'Traditional Japanese color woodblock prints with flowing ink outlines, flat muted mineral colors, soft wiped sky gradients, and textured paper. Shadows nearly vanish, keeping shapes decorative and flat like Hokusai or Hiroshige prints.',
  ask: 'Use an ukiyo-e woodblock print style: crisp 1 to 2 pixel dark ink outlines, flat muted mineral colors, hand-wiped indigo-to-cream sky gradients, and subtle paper woodgrain, avoiding 3D cast shadows or glossy highlights.',
  right: [
    'Flowing dark ink outlines around flat, muted mineral color blocks',
    'Soft hand-wiped sky and mountain gradients fading into warm paper',
    'Subtle woodgrain and paper fiber texture with almost no cast shadows',
  ],
  wrong: [
    'Pale bleeding washes with no crisp outlines (that is watercolor)',
    'Black and gray ink with no color (that is ink wash)',
    'Stark two-tone carved black ink with chisel cuts (that is woodcut)',
  ],
  searches:
    'japanese woodblock hokusai hiroshige edo print bokashi washi traditional okami mineral flat ukiyoe nishiki-e sumi indigo scroll eastern folk',
  confusedWith: ['watercolor', 'ink-wash', 'woodcut', 'art-nouveau', 'illuminated-manuscript'],
  order: 76,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
float oval(vec2 p, vec2 r) { return (length(p / r) - 1.) * min(r.x, r.y); }
// Flat plate of color with an even inked edge; without the style, just the color.
vec3 plate(vec3 under, vec3 color, float d, float line) {
  float px = .003;
  under = mix(under, color, smoothstep(px, -px, d));
  return on > .5 ? mix(under, vec3(.012, .028, .075), smoothstep(line + px, line - px, abs(d))) : under;
}
// Foam: a row of round lobes with small hooked fingers. a runs along the edge, d away from it.
float foamEdge(float a, float d, float size) {
  float lobes = abs(fract(a) - .5) * 2., small = abs(fract(a * 2.7 + .3) - .5) * 2.;
  return d - size * (sqrt(max(1. - lobes * lobes, 0.)) * .8 + .35 * sqrt(max(1. - small * small, 0.)));
}
vec3 picture(vec2 p) {
  bool print = on > .5;
  float bob = .02 * sin(time * .9);
  float grain = noise(vec2(p.x * 7. + 3. * noise(p * 2.), p.y * 95.)), fiber = noise(p * 120.);
  // Sky, wiped darker along the top and the horizon
  vec3 c = print ? vec3(.8, .69, .47) : mix(vec3(.75, .88, .95), vec3(.25, .52, .85), smoothstep(-.3, 1., p.y));
  if (print) {
    c = mix(c, vec3(.075, .15, .27), smoothstep(.68, 1.02, p.y + .04 * noise(vec2(p.x * 3., 1.))));
    c = mix(c, vec3(.62, .42, .27), .75 * smoothstep(.25, -.35, p.y));
  }
  // The mountain far behind
  vec2 m = p - vec2(.62, -.4);
  float side = abs(m.x) - .4 * pow(clamp(1. - m.y / .47, 0., 2.), 1.45) - .035;
  float fuji = max(side * .75, m.y - .43);
  float snow = m.y - .25 - .05 * abs(fract(m.x * 9.) - .5) * 2. - .03 * abs(fract(m.x * 21.) - .5);
  vec3 slope = print ? mix(vec3(.17, .25, .33), vec3(.045, .1, .2), smoothstep(0., .3, m.y)) : mix(vec3(.4, .52, .62), vec3(.2, .3, .42), smoothstep(0., .3, m.y));
  c = plate(c, snow > 0. ? vec3(.86, .82, .7) : slope, fuji, .005);
  // The great wave: a hill of water with a round hollow scooped out of its front
  vec2 w = p - vec2(0., bob);
  vec2 back = w - vec2(-.32, -.42), scoop = w - vec2(.56, -.13);
  float hill = oval(back, vec2(1.02, 1.2)), hollow = oval(scoop, vec2(.72, .56));
  float sea = p.y + .66 - .1 * sin(p.x * 3.2 + .8 + .15 * sin(time * .8)) - .3 * smoothstep(.75, 1.5, p.x);
  float body = max(hill, -hollow);
  float along = atan(scoop.y / .56, scoop.x / .72);
  float bands = length(scoop / vec2(.72, .56));
  vec3 deep = vec3(.018, .07, .2), mid = vec3(.07, .24, .43), pale = vec3(.42, .58, .6);
  float band = fract((bands - 1.) * 5.2 + .25 * sin(along * 3.));
  vec3 water = print ? (band < .42 ? deep : band < .72 ? mid : pale) : mix(vec3(.05, .3, .5), vec3(.35, .68, .78), smoothstep(-.8, .8, w.y));
  c = plate(c, water, body, .006);
  if (print && body < 0.) c = mix(c, deep, smoothstep(.028, .01, abs(band - .42)) + smoothstep(.028, .01, abs(band - .72)));
  // Foam along the back of the wave
  float run = atan(back.x / 1.02, back.y / 1.2);
  float crest = foamEdge(run * 9., -hill, .085 + .05 * smoothstep(-.5, .7, run));
  vec3 white = print ? vec3(.88, .85, .74) : vec3(.93, .97, 1.);
  float white1 = max(max(-hill * -1., crest), -hollow);
  c = plate(c, white, white1, .005);
  // Claws of foam reaching over the hollow
  float claws = 9.;
  for (int i = 0; i < 15; i++) {
    float k = float(i) / 14., a = mix(2.7, 1.66, k), big = mix(.03, .088, k) * (.85 + .3 * hash(vec2(i, 4.)));
    vec2 at = vec2(.56, -.13) + vec2(.72 * cos(a), .56 * sin(a));
    vec2 q = w - at;
    claws = min(claws, length(q) - big);
    // Three hooked fingers on each
    for (int f = 0; f < 3; f++) {
      float lean = -2.3 + .6 * float(f) + .3 * hash(vec2(i, f));
      vec2 root = q - big * .8 * vec2(cos(lean), sin(lean));
      root *= turn(-lean);
      float t = clamp(root.x / (big * 1.7), 0., 1.);
      root.y += big * .9 * t * t;
      claws = min(claws, (length(vec2(root.x - t * big * 1.7, root.y)) - big * .4 * (1. - .8 * t)) * .8);
    }
  }
  c = plate(c, white, claws, .005);
  if (print) c = mix(c, vec3(.4, .56, .6), .8 * smoothstep(-.03, -.045, claws) * step(.55, noise(w * 15.)));
  // Spray
  for (int i = 0; i < 26; i++) {
    float k = float(i), t = fract(hash(vec2(k, 2.)) + time * .06);
    vec2 at = vec2(.42 + .62 * hash(vec2(k, 5.)) , .62 - .75 * t) + vec2(.12 * hash(vec2(k, 9.)), 0.);
    float d = length(p - at) - .007 - .011 * hash(vec2(k, 7.));
    if (at.x > .3) c = plate(c, white, d, .0022);
  }
  // A long boat riding the trough
  vec2 b = (p - vec2(.62, -.6 + bob)) * turn(.13);
  float keel = -.035 + .55 * b.x * b.x, hull = max(max(b.y - keel - .055, keel - b.y), abs(b.x) - .38);
  for (int i = 0; i < 5; i++) {
    vec2 q = b - vec2(-.2 + .095 * float(i), .045);
    c = plate(c, print ? vec3(.06, .13, .25) : vec3(.12, .25, .45), oval(q, vec2(.036, .045)), .004);
    c = plate(c, vec3(.72, .5, .32), length(q - vec2(.016, .055)) - .022, .004);
  }
  c = plate(c, print ? vec3(.66, .45, .2) : vec3(.6, .38, .18), hull, .005);
  // The near sea
  float swell = fract((p.y + .1 * sin(p.x * 3.2 + .8)) * 6.5 + .35 * sin(p.x * 5.));
  c = plate(c, print ? (swell < .5 ? deep : swell < .75 ? mid : pale) : mix(vec3(.03, .2, .38), vec3(.12, .42, .58), smoothstep(-1., -.5, p.y)), sea, .006);
  float cap = foamEdge(p.x * 6.5, -sea, .055);
  c = plate(c, white, max(sea, cap), .005);
  if (!print) return c;
  // Title box
  vec2 t = p - vec2(-1.0, .66);
  c = plate(c, vec3(.74, .6, .36), box(t, vec2(.075, .2), .004), .004);
  vec2 cell = vec2(t.x / .1, t.y * 11.);
  float mark = min(abs(fract(cell.y * 2.) - .5), abs(t.x + .02 * sin(floor(cell.y) * 5.)) * 9.);
  c = mix(c, vec3(.03, .025, .03), smoothstep(.17, .1, mark) * step(abs(t.x), .038) * step(abs(t.y), .165) * step(.18, fract(cell.y)));
  // Wood grain and paper show through the ink
  c *= .9 + .16 * grain;
  c = mix(c, vec3(.8, .69, .47), .1 * fiber + .1 * smoothstep(.7, .95, grain));
  vec2 edge = vec2(aspect, 1.) - abs(p);
  float margin = min(edge.x, edge.y);
  c = mix(c, vec3(.02, .025, .05), smoothstep(.045, .042, margin));
  return mix(c, vec3(.83, .74, .55) * (.96 + .06 * fiber), smoothstep(.036, .033, margin));
}
`,
  },
});
