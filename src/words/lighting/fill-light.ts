import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Fill light',
  summary: 'Lifts the dark side a little',
  meaning:
    'A weak, soft light on the shadow side. It keeps the mood of the main light but lets you see detail in the dark half.',
  ask: 'Add a fill light: a weak, soft light on the shadow side, a quarter to half as strong as the main light, with no shadow of its own.',
  right: ['Detail shows in the dark half', 'It is still clearly darker than the lit half'],
  wrong: ['Both sides equally bright', 'A second set of shadows'],
  searches:
    'shadow side too dark half face black contrast bounce card soften shadows detail ambient reflector',
  confusedWith: ['three-point-lighting', 'global-illumination', 'area-light'],
  order: 210,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sunFrom: [-6, 2.2, 1.2],
      sun: 3.6,
      sky: [0x2a2438, 0x4a3b4e],
      ground: 0.45,
      hide: ['nearTree', 'stump'],
    },
    look: { ambient: 1.05, ambientColor: 0xb9c8ff },
    opposite: { ambient: 0.03 },
    camera: { from: [0.9, 1.75, 6.6], at: [0.05, 1.32, 0], height: 1.25, width: 1.5 },
  },
});
