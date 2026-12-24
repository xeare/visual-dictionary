import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Golden hour',
  summary: 'Low, warm sun and long shadows',
  meaning:
    'The hour after sunrise or before sunset. The sun is low, so light turns orange, shadows get very long and blue, and everything glows.',
  ask: 'Set the light to golden hour: a low, warm orange sun, very long soft shadows, and cool blue light in the shaded areas.',
  right: ['Shadows much longer than the objects', 'Warm light, cool shadows'],
  wrong: ['An orange tint over everything, shadows included', 'Short shadows from a high sun'],
  searches:
    'sunset sunrise warm orange evening morning time of day long shadows romantic cinematic dusk dawn low sun',
  confusedWith: ['moonlight', 'color-temperature', 'directional-light', 'blue-hour', 'day-night-cycle'],
  order: 220,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      sunFrom: [-7.5, 1.75, 3.4],
      sun: 5,
      sunColor: 0xffa04e,
      ambient: 1.15,
      ambientColor: 0x8fa6ff,
      sky: [0x5a7fb8, 0xffc27a],
    },
    opposite: { sunFrom: [-1.6, 8, 2.4], sky: [0x3f9fd8, 0xdff0f4] },
    camera: { from: [1.6, 2.9, 8.4], at: [0.9, 0.95, -0.4], height: 3.5, width: 4.7 },
  },
});
