import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Desaturation',
  summary: 'Colors drained to pale, muted tones',
  meaning:
    'Color strength is pulled down across the whole picture so bright hues turn pale, dusty, and nearly gray. It sets a bleak, somber, low-health, or flashback mood without shifting to pure black-and-white.',
  ask: 'Desaturate the final image: reduce color saturation by 70 to 85 percent toward neutral gray while preserving brightness, contrast, and faint original hues, without tinting into two colors or adding grain.',
  right: [
    'Every vivid color turns pale and dusty while keeping a faint trace of its original hue',
    'Brightness, shadows, and clean detail stay unchanged',
  ],
  wrong: [
    'Original hues replaced by a two-color gradient (that is duotone)',
    'Speckled noise covering the frame (that is film grain)',
    'Crushed contrast or harsh pure black-and-white with all color gone',
  ],
  searches:
    'muted washed out bleak gritty faded dull gray grey drained moody flashback lifeless pale low health somber monochrome colorless',
  confusedWith: ['duotone', 'film-grain', 'lifted-blacks', 'pastel-palette', 'sepia'],
  order: 28,
  picture: {
    kind: 'scene',
    still: 0.35,
    setting: {
      sky: [0x1c7be8, 0xa8e0ff],
      fog: [28, 78],
      sunFrom: [4.2, 6.0, 4.5],
      sunColor: 0xfff8e8,
      sun: 3.2,
      ambientColor: 0x9ec4f5,
      ambient: 0.95,
      ground: 1.05,
    },
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 c = screen(scene(uv));
  float luma = dot(c, vec3(.2126, .7152, .0722));
  return mix(vec3(luma), c, .28);
}
`,
      },
    },
    camera: { from: [-2.2, 1.42, 5.8], at: [0.18, 1.24, 0], height: 2.45, width: 3.25 },
  },
});
