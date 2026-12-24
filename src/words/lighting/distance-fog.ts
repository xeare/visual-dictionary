import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Distance fog',
  summary: 'Far things fade away',
  meaning:
    'The farther away something is, the more it fades into the air. It adds depth and hides where the world ends.',
  ask: 'Add distance fog: far things fade into the sky color while near things stay clear.',
  right: ['Near things clear, far things pale', 'Fog color matches the sky'],
  wrong: ['Everything equally hazy', 'Visible beams (that is god rays)'],
  searches: 'mist misty haze hazy atmosphere depth silent hill foggy distance fade clouds spooky',
  confusedWith: ['god-rays', 'depth-of-field', 'depth-layering', 'lifted-blacks', 'pop-in', 'biome-blending'],
  order: 60,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: { fog: [5.6, 14], sky: [0xb9c6c9, 0xcfd8d8] },
    camera: { from: [1.5, 2.1, 7.2], at: [0.9, 1.45, 0], height: 3.5, width: 4.6 },
  },
});
