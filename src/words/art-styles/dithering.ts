import { defineWord } from '../../dictionary/word';

/** The same four colors both times. Only how the shades between them are handled changes. */
const fourColors = (threshold: string) => ({
  pixelRows: 130,
  effect: {
    glsl: /* glsl */ `
// Each cell of a repeating 4 by 4 grid rounds up at a different brightness.
const float grid[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.);
const vec3 colors[4] = vec3[4](vec3(.13, .1, .23), vec3(.55, .2, .36), vec3(.94, .55, .35), vec3(1., .92, .72));
vec3 effect(vec2 uv) {
  ivec2 cell = ivec2(mod(floor(uv / texel), 4.));
  float dithered = (grid[cell.x + cell.y * 4] + .5) / 16.;
  float light = dot(screen(scene(uv)), vec3(.3, .59, .11));
  float shade = clamp((light - .08) / .74, 0., 1.) * 3.;
  return colors[int(clamp(floor(shade + ${threshold}), 0., 3.))];
}
`,
  },
});

export default defineWord({
  name: 'Dithering',
  summary: 'Speckled dots fake missing shades',
  meaning:
    'With only a few colors to work with, in-between shades are faked by mixing dots of two colors in a tight checkered pattern.',
  ask: 'Use dithering: limit the picture to a few flat colors and fake every shade in between with a tight, regular dot pattern.',
  right: ['A fine checkered pattern where shades change', 'Only a handful of actual colors'],
  wrong: [
    'Dots that grow with darkness (that is halftone)',
    'Hard bands of color with no pattern between them',
  ],
  searches:
    'retro speckled dotted checkered pattern old computer few colors grainy obra dinn game boy 1 bit noise gif',
  confusedWith: [
    'halftone',
    'pixel-art',
    'posterization',
    '1-bit',
    'ascii-art',
    'risograph',
    'color-banding',
    'game-boy-style',
    'pointillism',
  ],
  order: 95,
  picture: {
    kind: 'scene',
    still: 0.5,
    // Dusk, so the bright sword stands out from what is behind it
    setting: { sky: [0x1d1836, 0xb0645a], ground: 0.42, sun: 4, fog: [9, 40] },
    camera: { from: [1.5, 1.5, 6.5], at: [0.12, 1.2, 0], height: 1.95, width: 2.3 },
    look: fourColors('dithered'),
    opposite: fourColors('.5'),
  },
});
