import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Scanlines',
  summary: 'Dark horizontal lines across the screen',
  meaning:
    'Thin, evenly spaced dark horizontal lines running across the whole picture, like the glowing phosphor rows of an old CRT television or arcade monitor. They are deeper in dark areas and slightly softer where bright rows bloom.',
  ask: 'Add CRT scanlines over the finished frame: evenly spaced dark horizontal lines at 20 to 40 percent strength, deeper in shadows and softer in highlights, without pixelating the image or warping the edges.',
  right: [
    'Clean, evenly spaced horizontal dark lines from top to bottom',
    'Underlying shapes stay sharp and unpixelated',
  ],
  wrong: [
    'Blocky square pixels replacing detail (that is pixel art)',
    'Random flickering speckle noise (that is film grain)',
    'Uneven shimmering moiré bands across the screen',
  ],
  searches:
    'crt arcade retro tv monitor television phosphor lines horizontal old screen vhs scanline stripes tube display',
  confusedWith: ['pixel-art', 'film-grain', 'glitch', 'night-vision'],
  order: 55,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x147a8c, 0xa8e8dc],
      ambient: 0.95,
      sun: 2.9,
      sunFrom: [4.5, 4.2, 3.8],
      ground: 0.95,
    },
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 c = screen(scene(uv));
  float luma = dot(c, vec3(.299, .587, .114));
  // Crisp, evenly spaced horizontal CRT phosphor rows (~84 lines)
  float wave = .5 + .5 * cos(uv.y * 84. * 6.2831853);
  float beam = pow(wave, mix(1.35, .72, luma));
  float depth = mix(.66, .46, luma);
  float scan = mix(1. - depth, 1.12 + .06 * luma, beam);
  // Ultra-subtle RGB aperture grille tint
  float sub = even(uv).x * 240. * 6.2831853;
  vec3 mask = 1. + .045 * vec3(cos(sub), cos(sub - 2.0943951), cos(sub + 2.0943951));
  return clamp(c * scan * mask, 0., 1.);
}
`,
      },
    },
    camera: { from: [2.2, 1.45, 5.8], at: [0.1, 1.32, 0], height: 2.0, width: 2.5 },
  },
});
