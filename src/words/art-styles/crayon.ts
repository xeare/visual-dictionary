import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Crayon',
  summary: 'Waxy, childlike scribbled color',
  meaning:
    'It looks drawn by a child with wax crayons: thick, wobbly outlines, bright scribbles that miss the edges, and white paper bumps showing through the wax.',
  ask: 'Use a crayon style: thick, wobbly waxy outlines and loose back-and-forth scribbles of bright color that miss the edges, with white paper grain showing through. No smooth fills, straight lines or shading.',
  right: [
    'White specks of paper showing through the color',
    'Scribbles that run past the outline',
    'Shaky lines and simple, childlike shapes',
  ],
  wrong: [
    'Thin gray lines (that is pencil sketch)',
    'Dusty lines on a dark board (that is chalkboard)',
    'Perfectly even color inside clean edges',
  ],
  searches:
    'kid child childlike drawing kids scribble wax crayola pastel colored pencil kindergarten fridge harold crayon physics yoshi island cute messy doodle',
  confusedWith: ['pencil-sketch', 'chalkboard', 'flat-vector'],
  order: 87.5,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
float seg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, w = b - a; return length(q - w * clamp(dot(q, w) / dot(w, w), 0., 1.)); }
float tooth(vec2 p) { return noise(p * 105.) * .55 + noise(p * 48. + 3.) * .25 + noise(p * 210.) * .2; }
// Paper bumps at this pixel, worked out once because every mark uses them
float bumps, waxBumps, drift;
vec2 shaky(vec2 p, float seed) { return p + on * (.022 * (vec2(noise(p * 5. + seed), noise(p * 5. + seed + 40.)) - .5) + .009 * (vec2(noise(p * 21. + seed), noise(p * 21. + seed + 9.)) - .5)); }
// Wax multiplies over what is already there, and skips the hollows of the paper
vec3 wax(vec3 c, vec3 color, float amount) { return mix(c, mix(c * color * 1.15, color, .72), clamp(amount, 0., 1.)); }
vec3 scribble(vec3 c, vec2 p, float d, vec3 color, float angle) {
  if (on < .5) return mix(c, color, smoothstep(.0025, -.0025, d));
  // One long zigzag: strokes wander, and each stops at its own distance from the edge
  vec2 q = p * turn(angle);
  q.y += .006 * sin(q.x * 4.3 + angle * 9.) + .004 * sin(q.x * 9.1 + angle * 23.);
  float lines = q.y * 25. + .25 * sin(q.x * 7. + angle * 5.), id = floor(lines), f = abs(fract(lines) - .5) * 2.;
  float reach = d + (hash(vec2(id, angle * 13.)) - .62) * .055;
  float press = smoothstep(1., .55, f) * .95 + .24;
  float amount = smoothstep(.0, -.014, reach) * smoothstep(.62 - .52 * press, .8 - .5 * press, bumps + .1);
  return wax(c, color, amount * .95);
}
// A thick outline, gone over a second time
vec3 stroke(vec3 c, vec2 p, float d, vec3 color, float w) {
  if (on < .5) return c;
  float again = abs(d + drift);
  float press = max(smoothstep(w, w * .35, abs(d)), .7 * smoothstep(w * .7, w * .2, again));
  return wax(c, color, press * smoothstep(.2, .42, waxBumps + .28 * press));
}
vec3 shape(vec3 c, vec2 p, float d, vec3 color, vec3 edge, float angle) { return stroke(scribble(c, p, d, color, angle), p, d, edge, .0145); }
vec3 mark(vec3 c, vec2 p, float d, vec3 color, float w) {
  return on > .5 ? stroke(c, p, d, color, w) : mix(c, color, smoothstep(.002, -.002, d - w * .7));
}
vec3 picture(vec2 p) {
  bumps = tooth(p);
  waxBumps = tooth(p + .3);
  drift = .022 * (noise(p * 4. + 30.) - .35);
  vec3 c = mix(vec3(.93), vec3(.93, .91, .86) * (.94 + .08 * bumps), on);
  vec3 blue = vec3(.06, .3, .85), green = vec3(.06, .5, .1), red = vec3(.85, .06, .05), yellow = vec3(1., .74, .02), brown = vec3(.33, .13, .04), purple = vec3(.4, .1, .6), black = vec3(.03), orange = vec3(1., .33, .02), pink = vec3(1., .45, .5);
  vec2 q = shaky(p, 1.);
  // A strip of sky at the top and grass at the bottom, as children draw them
  c = scribble(c, p, .72 - q.y + .05 * sin(q.x * 5.), vec3(.2, .55, .95), .08);
  c = scribble(c, p, q.y + .62 + .03 * sin(q.x * 6.), green, 1.35);
  // The sun lives in the corner
  vec2 s = q - vec2(aspect - .06, .96);
  float sun = length(s) - .33, a = atan(s.y, s.x);
  c = shape(c, p, sun, yellow, orange, .7);
  for (int i = 0; i < 6; i++) {
    float b = -1.75 - float(i) * .29;
    vec2 way = vec2(cos(b), sin(b));
    c = mark(c, p, seg(s, way * .4, way * (.52 + .06 * mod(float(i), 2.))), yellow, .02);
  }
  // House
  q = shaky(p, 7.);
  vec2 h = q - vec2(-.5, -.32);
  c = shape(c, p, box(h, vec2(.36, .3), 0.), red, black, .35);
  float roof = max(abs(h.x) * .75 + (h.y - .3) * .85 - .355, .3 - h.y);
  c = shape(c, p, box(h - vec2(.22, .55), vec2(.05, .14), 0.), brown, black, 1.2);
  c = shape(c, p, roof, brown, black, -.5);
  c = on > .5 ? mix(c, vec3(.93, .91, .86), .8 * smoothstep(.01, -.01, box(h - vec2(-.16, .06), vec2(.1, .1), 0.))) : c;
  c = shape(c, p, box(h - vec2(-.16, .06), vec2(.1, .1), 0.), yellow, black, .9);
  c = mark(c, p, min(seg(h, vec2(-.16, -.04), vec2(-.16, .16)), seg(h, vec2(-.26, .06), vec2(-.06, .06))), black, .011);
  c = shape(c, p, box(h - vec2(.15, -.13), vec2(.08, .17), 0.), purple, black, 1.4);
  c = mark(c, p, length(h - vec2(.19, -.13)) - .006, yellow, .014);
  // Smoke goes round and round
  vec2 k = q - vec2(-.2, .56);
  if (on > .5) c = stroke(c, p, abs(fract(length(k) / .045 - atan(k.y, k.x) / (2. * PI)) - .5) * .045 + max(length(k) - .13, 0.), vec3(.35), .009);
  else c = mix(c, vec3(.6), smoothstep(.002, -.002, length(k) - .12));
  // A stick-figure friend, holding a balloon
  q = shaky(p, 13.);
  vec2 f = q - vec2(.28, -.66);
  float wave = .04 * sin(time * 2.);
  float limbs = min(min(seg(f, vec2(0., .22), vec2(-.1, 0.)), seg(f, vec2(0., .22), vec2(.1, 0.))), min(seg(f, vec2(0., .4), vec2(-.17, .33 + wave)), seg(f, vec2(0., .4), vec2(.19, .5))));
  c = mark(c, p, limbs, black, .0155);
  c = mark(c, p, min(seg(f, vec2(-.1, 0.), vec2(-.15, .0)), seg(f, vec2(.1, 0.), vec2(.15, 0.))), black, .018);
  c = shape(c, p, max(abs(f.x) - .055 - .2 * (.45 - f.y), abs(f.y - .31) - .14), blue, black, .2);
  c = shape(c, p, length(f - vec2(0., .6)) - .145, vec3(1., .72, .5), black, .5);
  vec2 e = f - vec2(0., .6);
  c = mark(c, p, min(length(e - vec2(-.05, .03)), length(e - vec2(.05, .03))) - .004, black, .013);
  c = mark(c, p, max(abs(length(e - vec2(0., .0)) - .075), e.y + .02), red, .0115);
  for (int i = 0; i < 7; i++) {
    float b = .35 + float(i) * .4;
    c = mark(c, p, seg(e, vec2(cos(b), sin(b)) * .14, vec2(cos(b + .15), sin(b + .15)) * .21), orange, .013);
  }
  vec2 b = f - vec2(.33 + wave * .5, 1.02);
  c = mark(c, p, seg(f, vec2(.19, .5), vec2(.33 + wave * .5, .86)), black, .007);
  c = shape(c, p, length(b * vec2(1.12, 1.)) - .165, pink, red, -.6);
  // Flowers as tall as knees
  for (int i = 0; i < 3; i++) {
    vec2 g = q - (i == 0 ? vec2(.72, -.42) : i == 1 ? vec2(.98, -.5) : vec2(-1.06, -.46));
    c = mark(c, p, min(seg(g, vec2(0.), vec2(0., -.26)), seg(g, vec2(0., -.2), vec2(.07, -.12))), green, .015);
    float petals = length(g) - .072 - .03 * cos(atan(g.y, g.x) * 5.);
    c = shape(c, p, petals, i == 0 ? purple : i == 1 ? orange : pink, i == 1 ? red : purple, float(i) + .3);
    c = scribble(c, p, length(g) - .035, yellow, .3);
  }
  return c;
}
`,
  },
});
