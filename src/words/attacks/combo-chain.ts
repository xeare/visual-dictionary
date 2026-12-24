import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

export default defineWord({
  name: 'Combo chain',
  summary: 'Each swing flows into another',
  meaning:
    'Pressing attack again plays a different swing that starts where the last one ended, so several blows become one flowing sequence, usually with a bigger finisher. Also called a combo string.',
  ask: 'Build a combo chain: three different attacks, each starting from the pose the last one ended in, the third the strongest. Do not return to the idle stance between them.',
  right: [
    'Every swing starts where the last one ended',
    'Three clearly different swings, the last one biggest',
  ],
  wrong: ['The same swing over and over', 'Going back to the resting stance between swings, so it stutters'],
  searches:
    'combo string sequence light light heavy attack repeat same swing repetitive stutter flow one two three finisher hack and slash button mashing',
  confusedWith: [
    'animation-canceling',
    'input-buffering',
    'animation-blending',
    'feint',
    'flurry',
    'spin-attack',
    'combo-counter',
  ],
  order: 40,
  picture: {
    kind: 'motion',
    background: '#702c12',
    loop: 3.2,
    still: 1.66,
    frames: [0.52, 0.8, 1.06, 1.34, 1.66],
    draw(pen, time, on) {
      const { floor, ease, clamp } = pen;
      const [ground, size] = [445, 0.98];
      floor(ground);
      const slash: Stance = {
        ...stances.strike,
        hands: [
          [62, -48],
          [-40, -44],
        ],
        sword: -0.62,
      };
      const rising: Stance = {
        ...stances.strike,
        hip: 106,
        lean: -0.06,
        feet: [
          [46, 0],
          [-50, 0],
        ],
        hands: [
          [58, 58],
          [-44, -50],
        ],
        sword: 1.05,
      };
      const drawn: Stance = {
        ...stances.guard,
        hip: 92,
        lean: -0.1,
        hands: [
          [-46, 2],
          [48, -8],
        ],
        sword: 0.1,
      };
      const thrust: Stance = {
        ...stances.strike,
        hip: 72,
        lean: 0.46,
        feet: [
          [94, 0],
          [-98, 0],
        ],
        hands: [
          [88, 10],
          [-74, 24],
        ],
        sword: 0.02,
      };
      const lands = [0.5, 1.04, 1.58] as const;
      const [a, b, d] = lands;
      const blows = on ? [slash, rising, thrust] : [slash, slash, slash];
      const keys: Parameters<typeof stanceAt>[0] = on
        ? [
            [0, stances.guard],
            [0.3, stances.windUp],
            [a - 0.08, stances.windUp],
            [a, slash, 'fast'],
            [b - 0.1, { ...slash, hip: 84, sword: -1 }],
            [b, rising, 'fast'],
            [b + 0.16, rising],
            [d - 0.09, drawn],
            [d, thrust, 'fast'],
            [2.3, thrust],
            [2.8, stances.guard],
          ]
        : [
            [0, stances.guard],
            ...lands.flatMap(
              (hit) =>
                [
                  [hit - 0.2, stances.guard],
                  [hit - 0.1, stances.windUp],
                  [hit, slash, 'fast'],
                  [hit + 0.12, slash],
                  [hit + 0.25, stances.guard],
                ] as Parameters<typeof stanceAt>[0],
            ),
          ];
      const spots = [115, 257, 367];
      const step = (from: number, hit: number) => ease((time - hit + 0.14) / 0.14) * from;
      const home = ease((time - 2.45) / 0.6);
      const x = (spots[0]! + step(142, b) + step(110, d)) * (1 - home) + spots[0]! * home;
      const past = lands.filter((hit) => time >= hit).length;
      // The blows so far, left where they landed
      if (time < 2.6)
        for (let i = 0; i < past - 1; i++)
          drawFighter(pen, spots[i]!, ground, blows[i]!, { size, alpha: 0.42 });
      let enemy = 335;
      for (const [i, hit] of lands.entries())
        enemy += [82, 148, 85][i]! * (1 - (1 - clamp((time - hit) / 0.3)) ** 3);
      enemy = enemy * (1 - home) + 335 * home;
      const last = lands[past - 1];
      const hurt = last !== undefined && time - last < (past === 3 ? 0.9 : 0.4);
      drawFighter(pen, enemy, ground, hurt ? stances.hurt : stances.guard, {
        facing: -1,
        size,
        sword: 0,
        colors: fighterColors.purple,
        hurt,
      });
      const pose = stanceAt(keys, time);
      drawFighter(pen, x, ground, pose, { size });
      if (last !== undefined && time - last < 0.2) {
        const finisher = past === 3 && on;
        const height = on ? [320, 235, 290][past - 1]! : 320;
        drawBurst(pen, enemy - 22, height, (finisher ? 118 : 74) * (1 - (time - last) * 1.6));
      }
    },
  },
});
