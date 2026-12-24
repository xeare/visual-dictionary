import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Crash zoom',
  summary: 'Slams in close on a face',
  meaning:
    'The lens zooms in extremely fast from a wide view to a close-up. It shouts "look at this", for shock, drama or a joke.',
  ask: 'Add a crash zoom: go from the wide view to a tight close-up in about 0.2 seconds, hold for at least half a second, and keep the subject fixed in the frame. Use it rarely.',
  right: ['It happens in a blink, then holds still', 'The subject stays in the same place on screen'],
  wrong: [
    'A slow, gentle push in',
    'The background stretching while the subject stays put (that is a dolly zoom)',
  ],
  searches:
    'fast zoom in snap zoom dramatic face close up tarantino anime reveal shock comedic punch in sudden',
  confusedWith: ['dolly-zoom', 'whip-pan', 'zoom-to-fit'],
  order: 126,
  picture: {
    kind: 'scene',
    still: 1.4,
    frames: [0.6, 0.92, 0.98, 1.05, 1.8],
    look: {},
    camera({ on, time }) {
      const t = Math.min(1, Math.max(0, ((time % 2.6) - 0.88) / 0.2));
      const close = on ? t * t * (3 - 2 * t) : 0;
      const wide = 5.4 * (1 - close) + 0.95 * close;
      return {
        from: [1.7, 1.75, 6.4],
        at: [0.05 + 0.4 * (1 - close), 1.38 - 0.23 * (1 - close), 0],
        height: wide,
        width: wide * 1.15,
      };
    },
  },
});
