import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Lifted blacks',
  summary: 'Blacks fade to milky grey',
  meaning:
    'The darkest parts of the finished picture are raised to grey, so nothing is truly black. It gives a soft, faded look, like an old photo or matte print.',
  ask: 'Lift the blacks: raise the darkest tones of the finished picture to a soft grey, near and far alike. Leave the bright tones alone, and do not add fog.',
  right: ['Nothing in the picture is black', 'Near and far shadows are equally faded'],
  wrong: [
    'Only far things turning pale (that is distance fog)',
    'Colors gone but blacks still black (that is desaturation)',
  ],
  searches:
    'faded washed out matte milky old photo vintage low contrast grey blacks haze film look dreamy flat retro filter',
  confusedWith: ['crushed-blacks', 'distance-fog', 'desaturation', 'overexposure'],
  order: 14,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 c = screen(scene(uv));
  // Raises the bottom of the scale and leaves the top where it was.
  return mix(vec3(.38, .385, .4), vec3(1.), c);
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
