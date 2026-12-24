import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Holographic foil',
  summary: 'Printed foil with moving rainbow sparkle',
  meaning:
    'Shiny foil stamped with tiny grooves that split light into a rainbow. As you tilt it, bands of color sweep across and little star or dot shapes flash on and off. Best known from rare trading cards.',
  ask: 'Give it holographic foil: bright silver with bold rainbow bands sweeping across as it tilts, plus a repeating pattern of small stars that flash a different color. Keep the artwork readable.',
  right: ['Rainbow bands move as it tilts', 'Small shapes flash one after another'],
  wrong: [
    'Soft pastel swirls (that is mother of pearl)',
    'Thin rainbow rings like a soap bubble (that is iridescence)',
    'A see-through blue figure (that is a hologram)',
  ],
  searches:
    'pokemon card shiny rare trading card holo sticker rainbow foil hologram prism collectible gacha legendary y2k',
  confusedWith: ['iridescence', 'mother-of-pearl', 'hologram', 'opalescence', 'rarity-colors'],
  order: 83,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 rainbow(float t) { return .5 + .5 * cos(2. * PI * (t + vec3(0., .33, .67))); }
float star(vec2 p, float r) { p = abs(p); return (pow(p.x, .55) + pow(p.y, .55)) - pow(r, .55); }
float dragon(vec2 p) {
  // A flying bird of fire: body, wings and tail
  vec2 q = vec2(abs(p.x), p.y);
  float d = length((p - vec2(0., .0)) * vec2(1.7, 1.)) - .13;
  d = min(d, length(p - vec2(0., .16)) - .06);
  d = min(d, max(length(q - vec2(.13, -.06)) - .26, -(length(q - vec2(.2, -.17)) - .25)));
  d = min(d, max(abs(q.x - .02) - .05 * smoothstep(-.34, -.1, p.y), abs(p.y + .2) - .14));
  return d;
}
vec3 picture(vec2 p) {
  float sway = sin(time * .8 + .6);
  vec2 q = p * turn(-.12);
  q.x *= 1. + .05 * sway * q.y;
  vec3 desk = vec3(.09, .06, .17) * (1.2 - .3 * length(p));
  float card = box(q, vec2(.62, .88), .06);
  vec3 c = desk * mix(.35, 1., smoothstep(-.05, .18, box(q - vec2(.04, -.05), vec2(.62, .88), .06)));
  if (card > .004) return c;
  vec3 frame = vec3(.93, .72, .13);
  float art = box(q - vec2(0., .2), vec2(.53, .47), .02), words = box(q - vec2(0., -.55), vec2(.53, .22), .02);
  float tilt = q.x * .75 + q.y * .5 + .45 * sway;
  vec3 silver = vec3(.55, .57, .6) + .28 * smoothstep(.35, .0, abs(fract(tilt * .8) - .5));
  vec2 u = q * 8.5, cell = floor(u + vec2(.5 * mod(floor(u.y), 2.), 0.)), f = fract(u + vec2(.5 * mod(floor(u.y), 2.), 0.)) - .5;
  float flash = pow(.5 + .5 * sin(6.28 * (hash(cell) + tilt * 1.2)), 2.);
  vec3 foil = mix(vec3(1.), rainbow(tilt * 1.5 + .06 * noise(q * 6.)), .72) * (.5 + .5 * smoothstep(.0, .4, abs(fract(tilt * 1.5) - .5) + .12));
  foil += rainbow(hash(cell + 3.) + tilt) * flash * 1.5 * smoothstep(.12, -.04, star(f, .3 + .16 * hash(cell + 7.)));
  vec3 sheet = mix(silver, foil, on);
  c = frame;
  if (art < 0.) {
    c = sheet;
    float d = dragon((q - vec2(0., .22)) * .78);
    c = mix(c, vec3(.12, .02, .03), smoothstep(.022, .014, d));
    c = mix(c, mix(vec3(.95, .55, .05), vec3(.8, .08, .04), smoothstep(-.2, .3, q.y - abs(q.x) * .3)), smoothstep(.004, -.004, d));
    c = mix(c, vec3(1.), smoothstep(.004, -.004, length((vec2(abs(q.x), q.y) - vec2(.028, .44))) - .014));
  }
  if (words < 0.) {
    c = vec3(.93, .9, .8);
    float row = (q.y + .4) / .085, l = floor(row), wide = .42 - .22 * hash(vec2(l, 4.));
    if (l < 1. && l > -4.) c = mix(c, vec3(.3, .26, .24), smoothstep(.2, .14, abs(fract(row) - .5)) * step(-.44, q.x) * step(q.x, wide));
  }
  if (box(q - vec2(-.2, .765), vec2(.3, .035), .03) < 0.) c = vec3(.25, .12, .05);
  return c * (.92 + .12 * smoothstep(.2, .0, abs(q.x + q.y * .4 - .2 * sway)));
}
`,
  },
});
