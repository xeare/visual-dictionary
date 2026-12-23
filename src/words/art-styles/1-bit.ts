import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: '1-bit',
  summary: 'Only two colors, no gray tones',
  meaning:
    'Every pixel is strictly one of two flat colors, usually black and white, with no gray tones at all. All shading and depth are built from crisp ordered dither patterns and sharp silhouettes.',
  ask: 'Use a 1-bit style: restrict every pixel strictly to two flat colors, shade with crisp 4x4 or 8x8 Bayer dithering and sharp outlines, with zero gray tones or anti-aliasing.',
  right: [
    'Strictly two flat colors with zero intermediate grays',
    'Crisp pixel-grid dither patterns faking midtones',
    'Sharp silhouettes and outlines that read clearly',
  ],
  wrong: [
    'Multiple colors in the palette (that is dithering or pixel art)',
    'Soft gray pixels or anti-aliased edges',
    'Scaled round dots instead of square pixels (that is halftone)',
  ],
  searches:
    'one bit 1bit monochrome two tone black and white obra dinn playdate macintosh mac classic world of horror bayer stipple binary stark retro',
  confusedWith: [
    'dithering',
    'pixel-art',
    'halftone',
    'ascii-art',
    'woodcut',
    'manga',
    'film-noir',
    'game-boy-style',
  ],
  order: 98,
  picture: {
    kind: 'scene',
    still: 0.5,
    camera: { from: [0.55, 1.38, 6.2], at: [0.22, 1.02, 0], height: 2.1, width: 2.55 },
    setting: {
      ambient: 0.72,
      sun: 3.6,
      sunFrom: [5.4, 4.6, 3.4],
    },
    look: {
      outline: 0.026,
      pixelRows: 144,
      effect: {
        glsl: /* glsl */ `
// Recursive 8x8 Bayer matrix: every pixel outputs strictly ink or paper, zero grays.
float b2(vec2 p) {
  vec2 f = mod(floor(p), 2.);
  return f.x < .5 ? (f.y < .5 ? 0. : 3.) : (f.y < .5 ? 2. : 1.);
}
float bayer8(vec2 p) {
  return (b2(p) * 16. + b2(p * .5) * 4. + b2(p * .25) + .5) / 64.;
}
vec3 effect(vec2 uv) {
  float light = dot(screen(scene(uv)), vec3(.299, .587, .114));
  // Stretch values so deepest shadows hit solid ink and brightest sky/highlights hit crisp white.
  float tone = clamp((light - .15) / .68, 0., 1.);
  float bit = step(bayer8(uv / texel), tone);
  return mix(vec3(.045, .05, .065), vec3(.965, .97, .96), bit);
}
`,
      },
    },
  },
});
