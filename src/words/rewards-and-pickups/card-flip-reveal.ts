import { defineWord } from '../../dictionary/word';
import { rect, shape, item, type Item } from '../../pictures/sketch';

const cards: [Item, string][] = [
  ['apple', '#9aa3ad'],
  ['potion', '#3f93ff'],
  ['sword', '#ff9d2b'],
];

export default defineWord({
  name: 'Card flip reveal',
  summary: 'Cards turn over one by one',
  meaning:
    'Rewards lie face down and flip over one at a time, the best one last. Each turn is a tiny moment of suspense.',
  ask: 'Add a card flip reveal: start face down, flip cards one after another about 0.3 seconds apart, swap the picture when the card is edge-on, and save the rarest for last with a glow.',
  right: ['The picture changes exactly when the card is edge-on', 'The best card comes last'],
  wrong: [
    'All cards face up at once',
    'The front shows before the card has turned',
    'Mirrored text on the back',
  ],
  searches:
    'gacha pack opening trading cards turn over hearthstone booster reveal face down flip animation rewards one at a time',
  confusedWith: ['chest-opening-buildup', 'rarity-colors', 'staggered-timing'],
  order: 100,
  picture: {
    kind: 'motion',
    background: '#1f5c57',
    loop: 3.8,
    still: 1.62,
    frames: [0.2, 0.75, 1.15, 1.62, 2.8],
    draw({ c, ease }, time, on) {
      for (const [i, [kind, color]] of cards.entries()) {
        const starts = 0.5 + i * 0.5 + (i === 2 ? 0.2 : 0);
        const turned = on ? ease((time - starts) / 0.4) : 1;
        const x = 150 + i * 230;
        const front = turned > 0.5;
        if (i === 2 && front && on)
          for (let k = 0; k < 12; k++) {
            const a = (k / 12) * 6.283 + time * 0.4;
            shape(
              c,
              [
                [x, 260],
                [x + Math.cos(a - 0.1) * 235, 260 + Math.sin(a - 0.1) * 235],
                [x + Math.cos(a + 0.1) * 235, 260 + Math.sin(a + 0.1) * 235],
              ],
              '#ffd45e55',
            );
          }
        c.save();
        c.translate(x, 260 - Math.sin(turned * Math.PI) * 34);
        c.scale(Math.max(0.05, Math.abs(Math.cos(turned * Math.PI))), 1 + Math.sin(turned * Math.PI) * 0.06);
        rect(c, -94, -138, 188, 276, front ? color : '#f4e6c8', 20);
        if (front) {
          rect(c, -80, -124, 160, 248, '#2a3a4c', 12);
          item(c, kind, 0, 0, 128);
        } else {
          rect(c, -80, -124, 160, 248, '#8c2f55', 12);
          for (const r of [52, 30])
            shape(
              c,
              [
                [0, -r * 1.4],
                [r, 0],
                [0, r * 1.4],
                [-r, 0],
              ],
              r > 40 ? '#f4e6c8' : '#8c2f55',
            );
        }
        c.restore();
      }
    },
  },
});
