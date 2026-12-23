import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Lead room',
  summary: 'Open space ahead of the gaze',
  meaning:
    'Leaving open space in front of where a character looks or moves instead of crowding their face against the edge of the frame. It gives their gaze room to breathe and shows where they are headed.',
  ask: 'Give the subject lead room: place them off-center with 60 to 70 percent of the frame open in front of their gaze or motion, never crowding their face against the edge they face.',
  right: [
    'Wide open space sits ahead of where the subject faces',
    'Their gaze and weapon point comfortably into the frame',
    'Less empty space sits wasted behind their back',
  ],
  wrong: [
    'Their nose and weapon nearly collide with the edge they face',
    'A huge empty gap stretches behind their back while the front feels cramped',
    'A dynamic camera sliding as they run (that is camera look-ahead)',
  ],
  searches:
    'nose room looking room headroom facing cramped edge breathing space framing short sighted gaze direction off center claustrophobic portrait',
  confusedWith: ['rule-of-thirds', 'camera-look-ahead'],
  order: 7,
  picture: {
    kind: 'scene',
    still: 0.4,
    setting: {
      sky: [0xd46a4a, 0xfbe0a8],
      cardSky: [0xc45a3c, 0xf7d090],
      sunFrom: [-5, 4.5, 6],
      sunColor: 0xffe4b8,
      ambientColor: 0xffe6cc,
    },
    look: {},
    camera: ({ aspect, on }) => {
      const height = 2.65;
      const width = 2.6;
      const visW = Math.max(height, width / aspect) * aspect;
      const shiftX = on ? visW * 0.22 : -visW * 0.26;
      return {
        from: [-0.12 + shiftX, 1.18, 7.1],
        at: [-0.12 + shiftX, 1.02, 0.1],
        height,
        width,
      };
    },
  },
});
