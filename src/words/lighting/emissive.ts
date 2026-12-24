import { defineWord } from '../../dictionary/word';
import { night } from '../../pictures/settings';

export default defineWord({
  name: 'Emissive',
  summary: 'Lit from within',
  meaning: 'The surface gives off its own light, so it stays bright in the dark, like a screen or neon tube.',
  ask: 'Make it emissive: the surface gives off its own light and stays bright in the dark, with no halo around it.',
  right: ['Stays bright in shadow', 'Even color with no shading on it'],
  wrong: ['A halo around it (that is bloom)', 'Bright only where light hits it'],
  searches: 'glow glowing neon self lit lava screen magic lamp glow in the dark material luminous',
  confusedWith: [
    'bloom',
    'cyberpunk',
    'thermal-vision',
    'light-pulse',
    'diegetic-interface',
    'overheat',
    'emissive-mask',
  ],
  order: 40,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: night,
    look: { glow: { sword: [0x18c8ff, 2.4], scarf: [0xff5a1e, 1.5] } },
  },
});
