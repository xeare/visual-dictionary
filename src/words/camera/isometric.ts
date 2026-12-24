import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Isometric',
  summary: 'Tilted view, no perspective',
  meaning:
    'Seen from a high corner with no perspective: things far away stay the same size as things up close, like a board game.',
  ask: 'Use an isometric camera: a high corner view with no perspective, so near and far things stay the same size.',
  right: ['Parallel lines stay parallel', 'Same size near and far'],
  wrong: ['Things shrinking with distance', 'A straight top-down view'],
  searches:
    'isometric top down board game strategy tactics diorama rts orthographic diablo city builder angle',
  confusedWith: [
    'tilted-camera',
    'miniature-look',
    'knolling',
    'one-point-perspective',
    'minimap',
    'cutaway',
    'orbit-camera',
    'top-down',
    'hex-grid',
  ],
  order: 10,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {}, // No perspective is the same as standing very far away with a very long lens.
    camera({ on }) {
      const reach = (on ? 110 : 6.2) / Math.sqrt(3);
      return {
        from: [0.9 + reach, 0.5 + reach, -0.7 + reach],
        at: [0.9, 0.5, -0.7],
        height: 3.9,
        width: 4.9,
      };
    },
  },
});
