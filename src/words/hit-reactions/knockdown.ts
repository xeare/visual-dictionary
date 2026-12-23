import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

// Feet swept off the ground, about to land on the back
const falling: Stance = {
  ...stances.flying,
  hip: 92,
  lean: 0.1,
  feet: [
    [52, 10],
    [20, 0],
  ],
  hands: [
    [66, 30],
    [40, 60],
  ],
  turn: 0.85,
};
const flat: Stance = {
  ...stances.down,
  hands: [
    [-14, 78],
    [-16, -80],
  ],
};

export default defineWord({
  name: 'Knockdown',
  summary: 'Knocked flat on the floor',
  meaning:
    'The blow takes the character off its feet and it lands flat on the ground, where it lies for a moment before getting up. It marks the end of an exchange.',
  ask: 'Add a knockdown for the strongest hits: the target is thrown off its feet, lands flat within about 0.4 seconds and stays down for 0.5 to 1 second. Do not let it bob back upright.',
  right: ['Whole body ends up lying flat', 'Falls fast, lands with weight', 'Stays down for a moment'],
  wrong: [
    'Still on its feet after a huge blow',
    'Tipping over and popping upright at once',
    'Sinking slowly to the knees (that is a crumple)',
  ],
  searches:
    'floored fall over on the back lying on the ground knocked over sweep off feet hard knockdown takedown wipe out toppled KO',
  confusedWith: [
    'get-up',
    'crumple',
    'ragdoll',
    'hitstun',
    'ground-bounce',
    'leg-sweep',
    'throw',
    'air-recovery',
  ],
  order: 60,
  picture: {
    kind: 'motion',
    background: '#7a4a1c',
    loop: 2.8,
    still: 1.02,
    frames: [0.4, 0.62, 0.76, 1.02, 1.9],
    draw(pen, time, on) {
      const { c, floor, clamp, mix } = pen;
      const [ground, size, impact, from, lands] = [450, 1.05, 0.6, 320, 0.95];
      floor(ground);
      const travel = clamp((time - impact) / (lands - impact));
      const x = on ? mix(from, 470, travel) : from;
      const hop = on ? Math.sin(travel * Math.PI) * 26 : 0;
      // One small bounce of the body after landing
      const bounce = on ? Math.sin(clamp((time - lands) / 0.2) * Math.PI) * 9 : 0;
      const target = on
        ? stanceAt(
            [
              [impact, stances.guard],
              [impact + 0.18, falling, 'fast'],
              [lands, flat, 'fast'],
            ],
            time,
          )
        : stanceAt(
            [
              [impact, stances.guard],
              [impact + 0.05, stances.hurt, 'fast'],
              [impact + 0.3, stances.hurt],
              [impact + 0.8, stances.guard],
            ],
            time,
          );
      const fade = clamp((time - 2.4) / 0.4);
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      if (on && time > impact + 0.1) {
        drawFighter(pen, from, ground, stances.guard, { ...purple, alpha: 0.2 * (1 - fade) });
        if (time > impact + 0.28)
          drawFighter(pen, 400, ground - 26, falling, { ...purple, alpha: 0.3 * (1 - fade) });
      }
      const hurt = on ? time > impact : time > impact && time < impact + 0.5;
      drawFighter(pen, x, ground - hop - bounce, target, { ...purple, hurt, alpha: 1 - fade });
      if (fade) drawFighter(pen, from, ground, stances.guard, { ...purple, alpha: fade });
      const landed = (time - lands) / 0.5;
      if (on && landed > 0 && landed < 1) {
        c.fillStyle = '#ffe3bd';
        c.globalAlpha = 0.8 * (1 - landed);
        for (const [dx, r] of [
          [-150, 15],
          [-122, 22],
          [190, 24],
          [222, 16],
        ] as const) {
          c.beginPath();
          c.arc(x + dx * (1 + landed * 0.25), ground - 12 - landed * 20, r, 0, 7);
          c.fill();
        }
        c.globalAlpha = 1;
      }
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.42, stances.windUp],
          [impact, stances.strike, 'fast'],
          [impact + 0.5, stances.strike],
          [impact + 1.1, stances.guard],
        ],
        time,
      );
      drawFighter(pen, 140, ground, attacker, { size, sword: 0 });
      const since = time - impact;
      if (since >= 0 && since < 0.2) {
        c.globalAlpha = 1 - since / 0.25;
        drawBurst(pen, 274, 302, 62 + since * 150);
        c.globalAlpha = 1;
      }
    },
  },
});
