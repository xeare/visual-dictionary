import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Letterboxing',
  summary: 'Black bars above and below',
  meaning:
    'Black bars cover the top and bottom of the screen, giving it the wide shape of a cinema film. Games slide them in to say: this is a story moment, not play.',
  ask: 'Add letterboxing: slide in solid black bars at top and bottom, each about 13% of the height on a widescreen display. Do not squash the picture or cover important things.',
  right: ['Two equal, solid black bars', 'The picture between them keeps its shape'],
  wrong: ['The picture squashed to fit', 'Soft dark corners (that is a vignette)'],
  searches:
    'black bars cinematic cutscene widescreen movie film top and bottom boss intro aspect ratio 21:9 strips',
  confusedWith: ['vignette', 'color-grading'],
  order: 58,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      effect: {
        glsl: 'vec3 effect(vec2 uv) { return abs(uv.y - .5) > .345 ? vec3(0.) : screen(scene(uv)); }',
      },
    },
    setting: {
      sky: [0x5a4a8c, 0xffb27a],
      sunFrom: [-6, 2.6, 2.4],
      sunColor: 0xffb070,
      ambient: 0.75,
      ambientColor: 0xc8b4e8,
      ground: 0.9,
      fog: [10, 44],
    },
    camera: { from: [-2.9, 0.85, 5.6], at: [0.95, 1.25, 0], height: 3.5, width: 4.2 },
  },
});
