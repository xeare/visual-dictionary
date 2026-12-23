import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Hatching',
  summary: 'Shadows drawn with lines',
  meaning:
    'Shading is made of thin pen strokes instead of solid tones. Darker areas get more lines, crossed over each other, like an old engraving.',
  ask: 'Use hatching: build shadows from thin parallel ink lines, crossing them where it is darkest, and leave lit areas as bare paper.',
  right: ['Lines you can count', 'Lines cross where it is darkest', 'Bare paper where light hits'],
  wrong: ['Outlines with empty shapes (that is line art)', 'Shadows made of dots (that is halftone)'],
  searches:
    'pen ink lines strokes crosshatch cross hatching engraving etching sketch drawn scratchy banknote old book manga',
  confusedWith: ['line-art', 'halftone', 'ink-wash', 'woodcut', 'manga', 'pencil-sketch'],
  order: 85,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      outline: 0.03,
      ambient: 0.75,
      sun: 3.6,
      effect: {
        glsl: /* glsl */ `
// One set of slightly unsteady pen strokes at an angle.
float strokes(vec2 p, float angle, float weight) {
  p += (vec2(noise(p * 7.), noise(p * 7. + 20.)) - .5) * .012;
  float across = p.x * sin(angle) + p.y * cos(angle);
  return smoothstep(weight, weight - .16, abs(fract(across * 46.) - .5) * 2.);
}
vec3 effect(vec2 uv) {
  float light = dot(screen(scene(uv)), vec3(.3, .59, .11));
  vec2 p = even(uv);
  float dark = 1. - light;
  float ink = strokes(p, .8, smoothstep(.34, .8, dark) * .75);
  ink = max(ink, strokes(p, -.75, smoothstep(.52, .95, dark) * .8));
  ink = max(ink, strokes(p, .05, smoothstep(.72, 1.1, dark) * .8));
  ink = max(ink, smoothstep(.9, .97, dark));
  return mix(vec3(.96, .94, .88), vec3(.1, .09, .12), ink);
}
`,
      },
    },
  },
});
