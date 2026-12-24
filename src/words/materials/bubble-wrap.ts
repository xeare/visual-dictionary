import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Bubble wrap',
  summary: 'Rows of clear air bumps',
  meaning:
    'Clear plastic film with rows of small trapped air bubbles, used to protect parcels. Each bubble is a tiny dome with its own bright highlight, and it bends the view of what it covers.',
  ask: 'Wrap it in bubble wrap: clear thin plastic with staggered rows of equal round air bubbles, each with a small sharp highlight and slightly bending the view behind it, plus a few popped ones.',
  right: ['Each bubble has its own highlight', 'What is behind looks bent'],
  wrong: [
    'Water beads of random sizes (those are water droplets)',
    'Solid white dots',
    'Glass with no bumps',
  ],
  searches:
    'packing plastic parcel package delivery shipping pop bubbles protective film moving box unboxing clear bumps',
  confusedWith: ['water-droplets', 'transmission', 'foam-rubber', 'foam', 'corrugated-cardboard'],
  order: 118,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
const float size = .23;
vec3 behind(vec2 p) {
  // A vase standing on a shelf
  vec3 c = mix(vec3(.93, .72, .2), vec3(.98, .82, .38), p.y * .5 + .5);
  c = mix(c, vec3(.5, .2, .1), step(p.y, -.66));
  float y = p.y + .02, wide = .13 + .27 * exp(-pow((y + .3) * 2.6, 2.)) + .1 * smoothstep(.3, .55, y);
  float vase = max(abs(p.x) - wide, max(y - .55, -.64 - y));
  vec3 glaze = mix(vec3(.05, .3, .5), vec3(.015, .1, .24), smoothstep(-.2, .35, p.x));
  glaze = mix(glaze, vec3(.92, .9, .82), step(abs(abs(y + .28) - .1), .022) + step(abs(y + .28 - .04 * sin(p.x * 34.)), .02));
  return mix(c, glaze, smoothstep(.004, -.004, vase));
}
vec3 picture(vec2 p) {
  vec2 q = p * turn(.09) + .01 * vec2(noise(p * 3.), noise(p * 3. + 9.));
  vec2 u = q / vec2(size, size * .866);
  float row = floor(u.y);
  u.x += .5 * mod(row, 2.);
  vec2 cell = floor(u), f = (fract(u) - .5) * vec2(size, size * .866);
  float r = length(f) / (size * .425), popped = step(.93, hash(cell + 3.));
  vec3 film = vec3(.05, .055, .06) + .1 * smoothstep(.6, .9, noise(vec2(q.x * 2. - q.y, q.y * 9.)));
  vec3 flat_ = behind(p) * .9 + vec3(.03);
  if (on < .5) return flat_ + .1 * smoothstep(.03, .0, abs(p.x * .6 + p.y - .55) - .07);
  vec3 c = behind(p) * .88 + film;
  if (r < 1.) {
    float up = sqrt(1. - r * r);
    vec3 n = normalize(vec3(f / (size * .425), up * .9 + .12));
    if (popped > .5) n = normalize(vec3(.6 * (noise(q * 28.) - .5), .6 * (noise(q * 28. + 9.) - .5), .5));
    c = behind(p - n.xy * .085 * (1. - popped * .8)) * (.82 + .2 * n.y) + .03;
    vec3 back = reflect(vec3(0., 0., -1.), n);
    c += vec3(1.3) * smoothstep(.13, .06, box(f / size - vec2(-.14, .16), vec2(.05, .035), .02) + .06) * (1. - popped);
    c += .5 * pow(max(dot(n, normalize(vec3(.6, -.6, .4))), 0.), 6.);
    c += popped * .35 * pow(max(dot(n, normalize(vec3(-.3, .4, .7))), 0.), 14.);
  }
  float rim = smoothstep(.09, .0, abs(r - 1.));
  return mix(c, vec3(1.), rim * (.18 + .3 * smoothstep(.1, -.2, dot(f, vec2(-.6, .8)) / size)));
}
`,
  },
});
