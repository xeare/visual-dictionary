import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Crushed blacks',
  summary: 'Dark areas become solid black',
  meaning:
    'Everything dark in the finished picture is pushed down to pure black, so detail in the shadows vanishes. It looks harsh and dramatic, and it is a mistake when players need to see in there.',
  ask: 'Crush the blacks: push the darkest quarter of the finished picture to pure black so shadow detail disappears. Do not darken the middle and bright tones.',
  right: ['Shadows are flat black with nothing inside', 'Bright parts look the same as before'],
  wrong: ['The whole picture darker', 'Greyish, faded shadows (that is lifted blacks)'],
  searches:
    'too dark shadows no detail pure black contrast harsh gritty noir cant see in shadows black blobs inky deep blacks',
  confusedWith: ['lifted-blacks', 'silhouette', 'tone-mapping', 'film-noir'],
  order: 12,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 c = screen(scene(uv));
  // Moves the black point up: anything darker than this has nowhere left to go.
  float light = dot(c, vec3(.3, .59, .11));
  return c * smoothstep(.27, .37, light);
}
`,
      },
    },
    setting: {
      sky: [0x4a6580, 0xb9a48f],
      sunFrom: [5, 4.2, 3],
      sun: 3,
      sunColor: 0xffd9ae,
      ambient: 0.24,
      ambientColor: 0xa8bcdc,
      ground: 0.75,
      fog: [9, 34],
    },
    camera: { from: [-1.5, 1.5, 6.8], at: [-0.35, 1.25, 0], height: 2.5, width: 3 },
  },
});
