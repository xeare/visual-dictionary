import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Pop art',
  summary: 'Repeated prints in loud, clashing colors',
  meaning:
    'The 1960s poster look made famous by Andy Warhol: one simple picture printed several times in a grid, each copy in different loud, unnatural flat colors with slightly misplaced black ink.',
  ask: 'Use a pop art screenprint style: repeat one bold image in a grid, each copy in a different set of 4 to 5 flat clashing colors, with black ink printed slightly off. No shading.',
  right: [
    'The same picture repeated with different colors each time',
    'Flat, loud colors that clash on purpose',
    'Black ink that does not quite line up with the color',
  ],
  wrong: [
    'Speech bubbles, panels and print dots (that is comic book)',
    'Copies that all share the same colors',
    'Soft shading or natural colors',
  ],
  searches:
    'andy warhol marilyn campbell soup screenprint silkscreen 60s sixties lichtenstein bright neon colors four panels repeated poster loud garish clashing',
  confusedWith: ['comic-book', 'posterization', 'halftone', 'risograph'],
  order: 13,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: { sunFrom: [4.8, 5, 4.6] },
    look: {
      surface: 'toon',
      outline: 0.03,
      effect: {
        depth: true,
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec2 grid = uv * 2., which = floor(grid), u = fract(grid);
  float panel = which.x + which.y * 2.;
  // The color plates sit a little to the side of the ink
  vec2 off = u + vec2(.012, -.009) * (panel > 1.5 ? 1. : -1.);
  vec3 c = screen(scene(off)), ink = screen(scene(u));
  float light = dot(c, vec3(.3, .59, .11)), dark = dot(ink, vec3(.3, .59, .11));
  bool back = distanceAt(off) > 8.6 || solid(off) < .5 || (off.y < .1 && c.g > c.b * 1.25 && c.r < c.g * 1.35 && light > .3);
  // Backdrop, skin, cap, coat, scarf
  vec3 a, b, d, e, f;
  if (panel < .5) { a = vec3(1., .84, 0.); b = vec3(1., .45, .68); d = vec3(.05, .72, .72); e = vec3(.9, .1, .2); f = vec3(.98, .97, .9); }
  else if (panel < 1.5) { a = vec3(.96, .12, .5); b = vec3(.98, .9, .2); d = vec3(.12, .25, .85); e = vec3(.05, .75, .55); f = vec3(1., .5, .05); }
  else if (panel < 2.5) { a = vec3(.05, .7, .85); b = vec3(1., .62, .15); d = vec3(.95, .15, .45); e = vec3(.98, .88, .1); f = vec3(.5, .15, .7); }
  else { a = vec3(1., .42, .08); b = vec3(.5, .9, .75); d = vec3(.45, .12, .65); e = vec3(.1, .3, .9); f = vec3(1., .85, .1); }
  vec3 flat_ = b;
  if (back) flat_ = a;
  else if (c.b > c.r * 1.15) flat_ = e;
  else if (c.r > .6 && c.b < c.r * .5) flat_ = f;
  else if (light < .42) flat_ = d;
  else if (abs(c.r - c.b) < .14) flat_ = vec3(.98, .97, .92);
  // Black ink: outlines and the deepest shadow, patchy like a squeegee print
  float near = step(distanceAt(u), 8.6) * solid(u);
  float patchy = noise(even(u) * 90.) * .1 + noise(even(u) * vec2(14., 50.)) * .06;
  float press = near * smoothstep(.2, .16, dark + patchy - .06);
  flat_ = mix(flat_, vec3(.07, .05, .08), press);
  vec2 gap = min(u, 1. - u) * vec2(aspect, 1.);
  return mix(vec3(.97, .96, .92), flat_, step(.014, min(gap.x, gap.y)));
}`,
      },
    },
  },
});
