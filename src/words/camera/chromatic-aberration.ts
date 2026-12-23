import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Chromatic aberration',
  summary: 'Colors split at the edges',
  meaning:
    'Red, green and blue do not quite line up, so edges get colored fringes, strongest near the corners. It imitates a cheap or broken lens.',
  ask: 'Add chromatic aberration: shift red and blue apart so edges get colored fringes, strongest at the corners and none in the center.',
  right: ['Red on one side of an edge, blue on the other', 'Stronger toward the corners'],
  wrong: ['The whole picture tinted one color', 'Everything blurry (that is depth of field)'],
  searches:
    'rgb split color fringe fringing glitch glitchy vhs lens broken 3d glasses anaglyph cyberpunk distorted',
  confusedWith: ['vignette', 'depth-of-field', 'glitch', 'radial-blur', 'dispersion', 'anaglyph-3d'],
  order: 45,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec2 fromCenter = uv - .5;
  vec2 shift = fromCenter * length(even(fromCenter)) * .075;
  return screen(vec3(scene(uv + shift).r, scene(uv).g, scene(uv - shift).b));
}
`,
      },
    },
  },
});
