import { defineWord } from '../../dictionary/word';
import { rect, disc, item, type Item } from '../../pictures/sketch';

const tiers: [string, Item, number][] = [
  ['#9aa3ad', 'apple', 1],
  ['#4fc34f', 'potion', 2],
  ['#3f93ff', 'shield', 3],
  ['#b25cff', 'gem', 4],
  ['#ff9d2b', 'sword', 5],
];

export default defineWord({
  name: 'Rarity colors',
  summary: 'Frame color shows how special',
  meaning:
    'Items wear a color for how rare they are: usually gray for common, then green, blue, purple and orange. One glance tells you what is worth picking up.',
  ask: 'Add rarity colors: give each tier one color on the frame, name and glow, in the usual order gray, green, blue, purple, orange, and add a second cue such as stars for color-blind players.',
  right: ['The order is the same everywhere in the game', 'The best tier stands out at once'],
  wrong: ['Colors chosen at random per item', 'Ten tiers nobody can tell apart'],
  searches:
    'common uncommon rare epic legendary tier loot quality item grade border green blue purple orange wow diablo',
  confusedWith: ['loot-beam', 'accent-color', 'inventory-grid', 'card-flip-reveal', 'holographic-foil'],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#232733',
    loop: 3,
    still: 1.5,
    frames: [0.2, 0.7, 1.2, 1.7, 2.6],
    draw({ c, clamp }, time, on) {
      for (const [i, [tint, kind, stars]] of tiers.entries()) {
        const color = on ? tint : '#9aa3ad';
        const x = 80 + i * 150;
        const lift = on ? Math.sin(clamp((time - 0.3 - i * 0.25) / 0.35) * Math.PI) * 26 : 0;
        const y = 260 - lift;
        if (on) rect(c, x - 76, y - 112, 152, 224, `${color}40`, 26);
        rect(c, x - 66, y - 102, 132, 204, color, 18);
        rect(c, x - 56, y - 92, 112, 184, '#171a22', 12);
        rect(c, x - 56, y - 92, 112, 130, `${color}66`, 12);
        item(c, kind, x, y - 27, 92);
        for (let s = 0; on && s < stars; s++) disc(c, x + (s - (stars - 1) / 2) * 19, y + 66, 7, color);
      }
    },
  },
});
