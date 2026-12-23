import { drawFighter, scatter, stanceAt, stances } from '../../pictures/fight';
import type { Stance } from '../../pictures/fight';
import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Dust puff',
  summary: 'Little clouds at the feet',
  meaning:
    'Small round clouds of dust spread sideways along the ground when someone lands, stomps or stops hard. It ties the feet to the floor and gives the body weight.',
  ask: 'Add a dust puff on landing: a few soft round clouds that spread sideways from the feet, low to the ground, and vanish within half a second; no sparks or shards.',
  right: ['Starts at the feet on contact', 'Spreads sideways and stays low', 'Bigger after a longer fall'],
  wrong: [
    'Landing without touching anything',
    'Dust shooting up like an explosion',
    'Dust after every small step',
  ],
  searches:
    'landing dust smoke cloud jump land stomp skid run poof footstep dash platformer floaty weightless feet ground',
  confusedWith: ['debris-burst', 'particles', 'shockwave', 'smoke-and-fire'],
  order: 70,
  picture: {
    kind: 'motion',
    background: '#23758f',
    loop: 2.4,
    still: 0.72,
    frames: [0.3, 0.55, 0.68, 0.88, 1.4],
    draw(pen, time, on) {
      const { floor, c, clamp } = pen;
      const [ground, lands, leaves] = [430, 0.5, 1.95];
      floor(ground);
      const { jump, guard } = stances;
      const crouch: Stance = {
        ...stances.crouch,
        hip: 62,
        feet: [
          [44, 0],
          [-40, 0],
        ],
        hands: [
          [62, 0],
          [-60, 6],
        ],
      };
      const falls = 250;
      const height =
        time < lands
          ? falls * (1 - (time / lands) ** 2)
          : time > leaves
            ? falls * (1 - (1 - (time - leaves) / (2.4 - leaves)) ** 2)
            : 0;
      const stance = stanceAt(
        [
          [lands, jump],
          [lands + 0.08, crouch, 'fast'],
          [lands + 0.35, crouch],
          [1.3, guard],
          [1.6, guard],
          [1.85, crouch],
          [leaves, jump, 'fast'],
        ],
        time,
      );
      const age = (time - lands) / 0.75;
      const puffs = (front: boolean) => {
        if (!on || age <= 0 || age >= 1) return;
        for (const side of [-1, 1])
          for (let i = 0; i < 8; i++) {
            if ((i % 3 === 0) !== front) continue;
            const spread = (70 + i * 28) * (1 - Math.exp(-5 * age));
            const size = (50 - i * 3.6 + 10 * scatter(i)) * clamp(age * 7) * (1 - age ** 2.2);
            const x = 380 + side * (34 + spread);
            const y = ground - size * 0.55 - age * (14 + 34 * scatter(i + 9));
            c.fillStyle = '#cdb58a';
            c.beginPath();
            c.arc(x, y + 5, size, 0, 7);
            c.fill();
            c.fillStyle = '#f3e4c3';
            c.beginPath();
            c.arc(x, y - 3, size * 0.9, 0, 7);
            c.fill();
          }
      };
      puffs(false);
      drawFighter(pen, 380, ground - height, stance, { size: 1.12, sword: 0 });
      puffs(true);
    },
  },
});
