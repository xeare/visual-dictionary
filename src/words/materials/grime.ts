import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Grime',
  summary: 'Dirt collected in the corners',
  meaning:
    'Dirt builds up in creases and under ledges and runs down in streaks, where nobody wipes and water drips. It is the opposite place from edge wear.',
  ask: 'Add grime: build up dark dirt in creases and under ledges, with streaks running down from them, and keep raised, touched parts cleaner.',
  right: ['Darkest in corners and seams', 'Streaks run straight down'],
  wrong: ['Dirt sprinkled evenly like noise', 'Damage on the outer edges (that is edge wear)'],
  searches:
    'dirty dirt stains streaks filthy grunge old bathroom tiles weathered too clean sterile rust leak mold',
  confusedWith: [
    'edge-wear',
    'moss',
    'ambient-occlusion',
    'patina',
    'rust',
    'charring',
    'dust-layer',
    'water-stains',
    'surface-imperfections',
  ],
  order: 210,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  // Bathroom tiles, a shelf and a pipe
  vec2 tile = p * 2.6 + vec2(.5, .2), f = fract(tile), e = min(f, 1. - f);
  float seam = min(e.x, e.y), pillow = smoothstep(0., .1, seam);
  vec3 c = vec3(.66, .74, .72) * (.93 + .1 * hash(floor(tile))) * mix(.62, 1., pillow);
  c += .16 * smoothstep(.03, .0, abs(f.y - .9)) * smoothstep(.1, .2, e.x);
  float below = .22 - p.y, shelf = box(p - vec2(0., .3), vec2(.82, .055), .015), pipe = box(p - vec2(.98, 0.), vec2(.075, 2.), .0);
  c *= 1. - .45 * smoothstep(.2, 0., below) * step(0., below) * step(abs(p.x), .84);
  float rough = fbm(p * 5.), fine = fbm(p * vec2(22., 5.));
  if (on > .5) {
    vec3 dirt = vec3(.09, .06, .025);
    float seams = smoothstep(.16, .0, seam + .1 * fine) * (.35 + .9 * smoothstep(.35, .65, rough));
    float runs = smoothstep(.42, .72, noise(vec2(p.x * 17., p.y * .7)) * .75 + .3 * noise(vec2(p.x * 48., p.y * 1.5)));
    float streak = runs * smoothstep(1.15 * noise(vec2(p.x * 9., 2.)) + .1, 0., below) * step(0., below) * smoothstep(.86, .8, abs(p.x));
    float side = smoothstep(.3, .05, pipe + .16 * rough);
    float low = smoothstep(-.35, -1.1, p.y + .5 * rough);
    c = mix(c, dirt * (.6 + .8 * fine), clamp(seams * .8 + streak * .95 + side * .7 + low * .8, 0., .94));
  }
  if (shelf < 0.) c = vec3(.5, .52, .53) * (p.y > .335 ? 1.35 : .85) * (1. - .55 * on * smoothstep(.04, .0, p.y - .245) * fine * 1.8);
  if (pipe < 0.) {
    float round_ = (p.x - .98) / .075;
    c = vec3(.62, .4, .2) * (.35 + .9 * sqrt(max(0., 1. - (round_ + .35) * (round_ + .35) * .5)));
    float joint = abs(p.y + .38) - .07;
    if (joint < 0.) c *= 1.25;
    c = mix(c, vec3(.1, .06, .03), on * .8 * smoothstep(.12, .0, abs(joint)) * smoothstep(.3, .6, rough + .2));
  }
  return c;
}
`,
  },
});
