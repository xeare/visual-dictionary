import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Duotone',
  summary: 'Everything mapped to two bold colors',
  meaning:
    'Every original color is stripped away and replaced with a smooth gradient between just two bold inks—one for dark shadows and one for bright highlights. Every shade in between blends cleanly from one color to the other.',
  ask: 'Apply a duotone effect: convert the image to high-contrast brightness and map it smoothly onto a 2-color gradient from deep shadow ink to vivid highlight ink, with no original hues, stepped bands, or grain.',
  right: [
    'Every original hue disappears into one smooth two-color gradient',
    'Deep shadows and bright highlights stay readable with punchy contrast',
  ],
  wrong: [
    'Hard stepped color bands keeping original hues (that is posterization)',
    'Grainy, slightly misaligned ink layers on paper (that is risograph)',
    'Original scene colors still peeking through a light tint',
  ],
  searches:
    'two color bicolor spotify graphic gradient map monochrome tint bold poster duality split tone ink indigo coral album cover stylized',
  confusedWith: [
    'posterization',
    'risograph',
    'desaturation',
    'limited-palette',
    'anaglyph-3d',
    'monochromatic-palette',
    'sepia',
  ],
  order: 27,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x2a7ae2, 0xbfe4ff],
      fog: [22, 60],
      sunFrom: [5.0, 5.5, 4.0],
      sunColor: 0xfff3de,
      sun: 3.1,
      ambientColor: 0x9ab8e8,
      ambient: 0.9,
      ground: 1.0,
    },
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 c = screen(scene(uv));
  float lum = dot(c, vec3(.299, .587, .114));
  float t = smoothstep(.13, .83, lum);
  vec3 shadowInk = vec3(.075, .055, .345);
  vec3 highlightInk = vec3(1.00, .435, .455);
  return mix(shadowInk, highlightInk, t);
}
`,
      },
    },
    camera: { from: [2.2, 1.35, 5.2], at: [0.05, 1.28, 0], height: 2.35, width: 3.0 },
  },
});
