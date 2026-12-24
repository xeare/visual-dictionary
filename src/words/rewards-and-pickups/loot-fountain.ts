import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, hop, coin, chest, type Point } from '../../pictures/sketch';

export default defineWord({
  name: 'Loot fountain',
  summary: 'Treasure sprays out and bounces',
  meaning:
    'Coins and items burst upward from a beaten enemy or an opened chest, fly in arcs, bounce and settle around it. A small reward suddenly feels like a jackpot.',
  ask: 'Add a loot fountain: launch the coins and items upward one after another in random arcs, let them bounce twice and settle, and make them collectible only after they land.',
  right: ['Pieces leave one after another, not all at once', 'They bounce and come to rest'],
  wrong: ['Coins that simply appear in a pile', 'Loot thrown off cliffs or through walls'],
  searches:
    'coins explode out of chest loot explosion shower jackpot diablo borderlands spray drops burst satisfying reward pinata',
  confusedWith: ['pickup-magnet', 'confetti', 'debris-burst', 'coin-fly-to-counter'],
  order: 20,
  picture: {
    kind: 'motion',
    background: '#573a8c',
    loop: 3.4,
    still: 1.05,
    frames: [0.2, 0.6, 1.05, 1.5, 2.8],
    draw({ c, ease }, time, on) {
      const ground = 440;
      rect(c, -900, ground, 3000, 900, '#2b1a4d');
      const opens = 0.3;
      chest(c, 380, ground, 150, ease((time - opens) / 0.12));
      for (let i = 0; i < 34; i++) {
        const rest = 380 + (scatter(i) - 0.5) * 620;
        const x0 = 380 + (rest - 380) * 0.72;
        const radius = 17 + scatter(i + 90) * 6;
        const floorY = ground + 8 + scatter(i + 60) * 60;
        if (!on) {
          if (time > opens)
            coin(c, 380 + (scatter(i) - 0.5) * 300, ground + 20 + scatter(i + 60) * 50, radius);
          continue;
        }
        const t = time - opens - 0.1 - i * 0.022;
        if (t < 0) continue;
        const [first, second] = [0.95, 0.35];
        let at: Point;
        if (t < first) at = hop([380, ground - 90], [x0, floorY], 200 + scatter(i + 30) * 160, t / first);
        else if (t < first + second) at = hop([x0, floorY], [rest, floorY], 55, (t - first) / second);
        else at = [rest, floorY];
        coin(c, at[0], at[1] - radius * 0.4, radius, t < first + second ? Math.cos(t * 13 + i) : 1);
      }
    },
  },
});
