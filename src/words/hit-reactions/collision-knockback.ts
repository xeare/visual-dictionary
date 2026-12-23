import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const thrown: Stance = { ...stances.flying, turn: 0.9 };
const others: [number, [string, string, string]][] = [
  [425, ['#4fb8a8', '#2f8578', '#43a596']],
  [530, ['#e8804a', '#b0542a', '#d6703c']],
];

export default defineWord({
  name: 'Collision knockback',
  summary: 'Thrown enemy bowls over others',
  meaning:
    'An enemy sent flying knocks down whoever it hits on the way, like a bowling ball. One strong blow can clear a whole crowd, and it makes bodies feel solid.',
  ask: 'Add collision knockback: when a launched enemy touches another, knock that one down too, losing a little speed at each hit. Do not let flying bodies pass through the others.',
  right: ['Each one falls only when it is touched', 'The flying one slows a little at every hit'],
  wrong: [
    'The body passing straight through the others',
    'Everyone falling at the same moment, as in an explosion',
  ],
  searches:
    'bowling pins domino dominoes crowd knock into each other chain reaction ragdoll pile strike throw enemy at enemies plow through group',
  confusedWith: ['knockback', 'shockwave', 'clipping'],
  order: 25,
  picture: {
    kind: 'motion',
    background: '#3f5f1e',
    loop: 3.2,
    still: 0.8,
    frames: [0.3, 0.6, 0.82, 1.02, 1.6],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      const [ground, size, hit, start] = [450, 0.88, 0.5, 265];
      floor(ground);
      const fade = clamp((time - 2.75) / 0.4);
      const since = time - hit;
      const lasts = 0.95;
      const flight = clamp(since / lasts);
      const way = (part: number) => start + 330 * (1 - (1 - part) ** 1.5);
      const x = way(flight);
      const high = 34 * Math.sin(Math.PI * clamp(flight * 1.02));
      const alpha = 1 - fade;
      for (const [i, [spot, colors]] of others.entries()) {
        // When the flying one gets here
        const touched = hit + lasts * (1 - (1 - (spot - 46 - start) / 330) ** (1 / 1.5));
        const after = on ? time - touched : -1;
        const pose = on
          ? stanceAt(
              [
                [touched, stances.guard],
                [touched + 0.12, { ...stances.flying, turn: 0.8 }, 'fast'],
                [touched + 0.42, stances.down, 'fast'],
              ],
              time,
            )
          : stances.guard;
        const options = { facing: -1, size, colors, sword: 0 } as const;
        const push = after > 0 ? (92 - i * 20) * (1 - (1 - clamp(after / 0.45)) ** 2) : 0;
        if (after > 0) drawFighter(pen, spot, ground, stances.guard, { ...options, alpha: 0.2 * alpha });
        drawFighter(
          pen,
          spot + push,
          ground - (after > 0 ? 34 * Math.sin(Math.PI * clamp(after / 0.42)) : 0),
          pose,
          {
            ...options,
            hurt: after > 0,
            alpha: on ? alpha : 1,
          },
        );
        if (on && fade) drawFighter(pen, spot, ground, stances.guard, { ...options, alpha: fade });
        if (after > 0 && after < 0.25) drawBurst(pen, spot - 16, 316, 74 * (1 - after * 2));
      }
      const pose = stanceAt(
        [
          [hit, stances.guard],
          [hit + 0.1, thrown, 'fast'],
          [hit + lasts - 0.15, thrown],
          [hit + lasts, stances.down, 'fast'],
        ],
        time,
      );
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      drawFighter(pen, x, ground - high, pose, { ...purple, hurt: since > 0, alpha });
      if (fade) drawFighter(pen, start, ground, stances.guard, { ...purple, alpha: fade });
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.34, stances.windUp],
          [hit, stances.strike, 'fast'],
          [1.3, stances.strike],
          [1.9, stances.guard],
        ],
        time,
      );
      drawFighter(pen, 118, ground, attacker, { size, sword: 0 });
      if (since > 0 && since < 0.22) {
        c.globalAlpha = 1;
        drawBurst(pen, 236, 312, 64 * (1 - since * 2));
      }
    },
  },
});
