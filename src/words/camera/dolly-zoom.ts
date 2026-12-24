import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Dolly zoom',
  summary: 'Background stretches, subject stays',
  meaning:
    'The camera moves in while zooming out, so the subject stays the same size but the world behind it stretches away.',
  ask: 'Do a dolly zoom: move the camera in while widening the view, so the subject stays the same size and the background stretches away.',
  right: ['Subject stays the same size', 'Background grows or shrinks'],
  wrong: ['Subject getting bigger (that is a plain push in)'],
  searches: 'vertigo zoom stretch dread realization warp background jaws horror shock',
  confusedWith: ['follow-camera', 'camera-punch', 'crash-zoom'],
  order: 30,
  picture: {
    kind: 'scene',
    still: 1.5,
    frames: [0.3, 1, 1.5, 2, 3],
    look: {},
    camera({ time, aspect, on }) {
      const swing = (time * 0.32) % 2;
      const amount = swing < 1 ? swing : 2 - swing;
      const distance = 12 - 9.5 * amount * amount * (3 - 2 * amount);
      const height = Math.max(2.9, 2.6 / aspect); // Holding the fitted height keeps the subject the same size; without, the lens never changes.
      return {
        from: [0.5, 1.15, distance],
        at: [0.25, 1.13, 0],
        height: on ? height : (height * distance) / 7.5,
        width: 0,
      };
    },
  },
});
