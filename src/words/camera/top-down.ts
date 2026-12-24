import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Top-down',
  summary: 'Seen from straight above',
  meaning:
    'The camera looks straight down, so you see the tops of heads, and the floor becomes a map. Nothing hides behind anything else.',
  ask: 'Use a top-down camera: look straight down with little or no perspective, keep the player centered, and make characters readable from above by hats, shoulders and shadows.',
  right: ['You see the tops of things and no horizon', 'Walls do not hide what is behind them'],
  wrong: ['A tilted corner view (that is isometric)', 'Characters that all look alike from above'],
  searches:
    'birds eye view overhead camera from above map view hotline miami gta 2 looking straight down floor plan',
  confusedWith: ['isometric', 'minimap', 'knolling'],
  order: 11,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {},
    camera({ on }) {
      return on
        ? { from: [0.4, 14, -0.39], at: [0.4, 0, -0.4], height: 4.4, width: 5.4 }
        : { from: [2.6, 2.6, 7], at: [0.4, 0.8, -0.4], height: 3.6, width: 4.4 };
    },
  },
});
