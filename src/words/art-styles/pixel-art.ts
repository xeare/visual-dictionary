import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Pixel art',
  summary: 'Big squares, few colors',
  meaning:
    'The picture is made of large visible squares from a small set of colors. Detail is implied, not drawn.',
  ask: 'Make it pixel art: render at low resolution, scale up with hard square pixels, and keep to a small fixed palette.',
  right: ['Hard square pixels, all one size', 'A small fixed palette'],
  wrong: ['Blurry upscaling', 'Squares of mixed sizes'],
  searches: 'retro 8bit 16bit chunky blocky squares old school arcade snes gameboy pixelated low res',
  confusedWith: [
    'painterly',
    'dithering',
    '1-bit',
    'ascii-art',
    'scanlines',
    'pixel-sprites-in-3d',
    'ps1-style',
    'game-boy-style',
    'mosaic',
    'compression-artifacts',
    'texel-density',
  ],
  order: 50,
  picture: {
    kind: 'scene',
    still: 0.5,
    // Light from the front, so the arm throws no shadow over the face
    setting: {
      sky: [0x4f9fd0, 0xbfe3e6],
      sunFrom: [5.5, 5, 4.2],
      sunColor: 0xffffff,
      ambientColor: 0xf4f6ff,
      ambient: 1,
      sun: 2.3,
    },
    camera: { from: [2.2, 1.5, 6.5], at: [0.05, 1.16, 0], height: 1.95, width: 2.3 },
    look: {
      surface: 'toon',
      outline: 0.036,
      pixelRows: 60,
      cardSky: [0x5f8fc4, 0x9ec9d6],
      effect: {
        glsl: /* glsl */ `
// Snap every pixel to the closest of 24 colors.
const vec3 palette[24] = vec3[24](
  vec3(0.090, 0.075, 0.059), vec3(0.173, 0.216, 0.263), vec3(0.184, 0.333, 0.592), vec3(0.373, 0.561, 0.769),
  vec3(0.620, 0.788, 0.839), vec3(0.914, 0.925, 0.847), vec3(0.949, 0.714, 0.196), vec3(0.867, 0.455, 0.220),
  vec3(0.710, 0.271, 0.169), vec3(0.365, 0.263, 0.208), vec3(0.604, 0.416, 0.247), vec3(0.890, 0.725, 0.541),
  vec3(0.310, 0.420, 0.247), vec3(0.490, 0.604, 0.361), vec3(0.706, 0.773, 0.478), vec3(0.545, 0.553, 0.600),
  vec3(0.122, 0.227, 0.439), vec3(0.498, 0.682, 0.525), vec3(0.945, 0.804, 0.627), vec3(0.722, 0.573, 0.416),
  vec3(0.482, 0.282, 0.161), vec3(0.710, 0.478, 0.110), vec3(0.239, 0.353, 0.204), vec3(0.788, 0.878, 0.878)
);
vec3 effect(vec2 uv) {
  vec3 c = screen(scene(uv));
  c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.18);
  vec3 best = c;
  float closest = 1e9;
  for (int i = 0; i < 24; i++) {
    vec3 gap = (c - palette[i]) * vec3(.9, 1.2, .8);
    float d = dot(gap, gap);
    if (d < closest) { closest = d; best = palette[i]; }
  }
  return best;
}`,
      },
    },
  },
});
