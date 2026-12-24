import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Orbit camera',
  summary: 'Swings around you in a circle',
  meaning:
    'The camera circles the character at a fixed distance while always looking at them. Moving the stick or mouse lets you look from any side.',
  ask: 'Add an orbit camera: rotate around the character at a fixed distance with mouse or stick, limit up and down to about 70 degrees, smooth it slightly, and always aim at the chest.',
  right: ['The character stays in the center while the background turns', 'The distance stays the same'],
  wrong: ['The character spinning instead of the view', 'Flipping over at the very top'],
  searches:
    'rotate camera around player third person free look mouse look turntable 360 circle spin around character viewer',
  confusedWith: ['follow-camera', 'isometric', 'lock-on-reticle', 'gimbal-lock'],
  order: 54,
  picture: {
    kind: 'scene',
    still: 1.5,
    frames: [0, 1, 2, 3, 4],
    setting: { hide: ['nearTree'] },
    look: {},
    camera({ on, time }) {
      const a = 1.1 + (on ? (time * Math.PI * 2) / 6 : 0);
      return { from: [Math.sin(a) * 3, 1.7, Math.cos(a) * 3], at: [0.1, 0.95, 0], height: 2.7, width: 3.2 };
    },
  },
});
