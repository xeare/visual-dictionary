import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Vignette',
  summary: 'Corners fade to dark',
  meaning: 'The picture gets darker toward its corners, which pulls your eye to the middle.',
  ask: 'Add a vignette: darken the picture smoothly toward the corners and leave the middle untouched.',
  right: ['Smooth darkening from the corners inward', 'The middle stays at full brightness'],
  wrong: ['A visible hard edge or ring', 'Corners going blurry instead of dark (that is depth of field)'],
  searches: 'dark corners edges border frame focus center old photo tunnel spotlight moody low health',
  confusedWith: [
    'chromatic-aberration',
    'depth-of-field',
    'speed-lines',
    'frame-within-a-frame',
    'damage-flash',
    'letterboxing',
    'iris-wipe',
    'low-health-warning',
  ],
  order: 47,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec2 fromCenter = (uv - .5) * 2.;
  float edge = smoothstep(.45, 1.35, length(fromCenter));
  return screen(scene(uv) * mix(1., .015, edge));
}
`,
      },
    },
  },
});
