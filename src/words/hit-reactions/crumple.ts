import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const doubled: Stance = {
  ...stances.stagger,
  hip: 96,
  lean: 0.6,
  feet: [
    [16, 0],
    [-26, 0],
  ],
  hands: [
    [-14, -58],
    [-20, -54],
  ],
};
// Both knees on the floor, head hanging, arms limp
const knees: Stance = {
  ...stances.guard,
  hip: 63,
  lean: 0.42,
  feet: [
    [-58, 6],
    [-44, 6],
  ],
  hands: [
    [6, -84],
    [-12, -86],
  ],
};
const faceDown: Stance = {
  ...stances.down,
  feet: [
    [4, -84],
    [-2, -78],
  ],
  hands: [
    [16, 78],
    [10, -80],
  ],
  turn: -1.57,
};

export default defineWord({
  name: 'Crumple',
  summary: 'Slowly folds to the knees',
  meaning:
    'The strength leaves the body: it doubles over, sinks to its knees and only then falls to the floor. The slow fall says "this one is helpless, hit it now".',
  ask: 'Add a crumple: after the hit, the target doubles over, sinks to its knees, holds a moment, then falls forward, over 1 to 2 seconds. Do not throw it back or drop it at once.',
  right: [
    'Slow, in stages, on the spot',
    'Kneels for a moment before falling',
    'Obvious chance for another hit',
  ],
  wrong: [
    'Dropping flat in an instant',
    'Thrown backward off its feet (that is a knockdown)',
    'Limbs flopping by physics (that is a ragdoll)',
  ],
  searches:
    'collapse slowly fall to knees sink down gut punch wind knocked out folds buckle legs give way slow fall helpless stun street fighter',
  confusedWith: ['knockdown', 'hitstun', 'ragdoll', 'get-up', 'dizzy', 'flattening'],
  order: 70,
  picture: {
    kind: 'motion',
    background: '#57504a',
    loop: 3.6,
    still: 1.4,
    frames: [0.35, 0.56, 0.95, 1.5, 2.5],
    draw(pen, time, on) {
      const { c, floor, clamp, mix, ease } = pen;
      const [ground, size, impact, x] = [455, 1.15, 0.5, 520];
      floor(ground);
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      const fade = clamp((time - 3.2) / 0.4);
      const target = on
        ? stanceAt(
            [
              [impact, stances.guard],
              [impact + 0.08, doubled, 'fast'],
              [impact + 0.35, doubled],
              [impact + 0.8, knees],
              [impact + 1.35, { ...knees, lean: 0.52 }],
              [impact + 1.9, faceDown, 'fast'],
            ],
            time,
          )
        : stanceAt(
            [
              [impact, stances.guard],
              [impact + 0.22, faceDown, 'fast'],
            ],
            time,
          );
      if (on && time > impact + 0.45) {
        const alpha = 0.26 * (1 - fade);
        drawFighter(pen, x, ground, stances.guard, { ...purple, alpha });
        c.globalAlpha = (1 - fade) * clamp((time - impact - 0.45) / 0.2);
        pen.arrow(
          [
            [665, 215],
            [665, 345],
          ],
          15,
        );
        c.globalAlpha = 1;
      }
      drawFighter(pen, x, ground, target, { ...purple, hurt: time > impact, alpha: 1 - fade });
      if (fade) drawFighter(pen, x, ground, stances.guard, { ...purple, alpha: fade });
      const gut: Stance = {
        ...stances.strike,
        hands: [
          [84, -28],
          [-40, -44],
        ],
      };
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.34, stances.windUp],
          [impact, gut, 'fast'],
          [impact + 0.16, gut],
          [impact + 0.5, stances.guard],
        ],
        time,
      );
      // Hits, then steps back out of the way
      const away = ease((time - impact - 0.12) / 0.4) - ease((time - 3.1) / 0.45);
      drawFighter(pen, mix(330, 130, away), ground, attacker, { size, sword: 0 });
      const since = time - impact;
      if (since >= 0 && since < 0.2) {
        c.globalAlpha = 1 - since / 0.25;
        drawBurst(pen, 478, 305, 62 + since * 150);
        c.globalAlpha = 1;
      }
    },
  },
});
