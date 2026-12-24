import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Film grain',
  summary: 'Fine moving speckle over everything',
  meaning:
    'A fine, flickering noise like old film stock or a camera in low light. It adds texture and mood, and hides banding in smooth areas.',
  ask: 'Add film grain: fine brightness noise that changes every frame, stronger in the dark and middle tones, and subtle enough to forget about.',
  right: ['Different in every frame', 'Hardly visible in the brightest areas'],
  wrong: ['Frozen speckle that looks like a dirty screen', 'Big colored dots'],
  searches: 'noise grainy noisy film movie old horror vintage analog static texture speckle iso gritty',
  confusedWith: [
    'dithering',
    'vignette',
    'retro-anime',
    'scanlines',
    'halation',
    'desaturation',
    'film-burn',
    'night-vision',
    'perlin-noise',
    'detail-texture',
  ],
  order: 50,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: { sky: [0x23262c, 0x6d7076], ambient: 0.7, sun: 2.4, sunFrom: [5, 3, 1.5], ground: 0.6 },
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 c = screen(scene(uv));
  c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, .3);
  vec2 q = even(uv) * 260. + floor(time * 18.) * 7.3;
  float grain = hash(floor(q)) * .65 + noise(q * .7) * .6 - .62;
  return c + grain * .27 * (1. - .6 * dot(c, vec3(.33)));
}
`,
      },
    },
    opposite: {
      effect: {
        glsl: 'vec3 effect(vec2 uv) { vec3 c = screen(scene(uv)); return mix(vec3(dot(c, vec3(.3, .59, .11))), c, .3); }',
      },
    },
    camera: { from: [-1.6, 1.35, 6.2], at: [0.1, 1.35, 0], height: 1.7, width: 2.1 },
  },
});
