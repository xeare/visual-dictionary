import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const low: Stance = {
  ...stances.crouch,
  hip: 56,
  lean: 0.1,
  feet: [
    [-46, 4],
    [-20, 0],
  ],
  hands: [
    [40, -40],
    [-46, -70],
  ],
};
const swept: Stance = {
  ...low,
  hip: 48,
  lean: -0.5,
  feet: [
    [114, 8],
    [-22, 0],
  ],
  hands: [
    [46, 0],
    [-34, -72],
  ],
};
const punch: Stance = {
  ...stances.strike,
  hands: [
    [86, -4],
    [-40, -44],
  ],
};
// Feet kicked out from under, back to the floor
const upended: Stance = {
  ...stances.flying,
  hip: 96,
  lean: 0.1,
  feet: [
    [70, 60],
    [44, 78],
  ],
  hands: [
    [-30, 60],
    [50, 50],
  ],
  turn: 0.95,
};

export default defineWord({
  name: 'Leg sweep',
  summary: 'Low kick takes their feet away',
  meaning:
    'The attacker drops low and swings a straight leg along the floor, knocking both feet out from under the opponent, who falls flat on their back.',
  ask: 'Add a leg sweep: drop into a crouch, swing one straight leg along the floor, and make the target’s feet fly out so it falls on its back in place. Do not push it away.',
  right: [
    'The kicking leg stays straight and close to the floor',
    'Feet go up first, then the back hits the floor',
  ],
  wrong: [
    'A kick at chest height',
    'The target thrown backward (that is knockback)',
    'The target toppling forward',
  ],
  searches:
    'sweep kick low kick trip trips tripping crouching heavy karate kid fall over legs knocked out floor capoeira martial arts',
  confusedWith: ['knockdown', 'dive-kick', 'attack-lunge'],
  order: 48,
  picture: {
    kind: 'motion',
    background: '#8a6410',
    loop: 2.8,
    still: 0.84,
    frames: [0.2, 0.55, 0.72, 0.86, 1.4],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      const [ground, size, hit, x, enemy] = [440, 1.05, 0.7, 250, 420];
      floor(ground);
      const since = time - hit;
      const fade = clamp((time - 2.35) / 0.4);
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      const swing = clamp((time - hit + 0.1) / 0.2);
      if (on && swing > 0 && time < 1.5) {
        c.strokeStyle = `rgba(255, 255, 255, ${0.75 * (1 - clamp((time - 0.9) / 0.5))})`;
        c.lineWidth = 16;
        c.lineCap = 'round';
        c.beginPath();
        c.ellipse(x, ground + 8, 178, 26, 0, Math.PI * (1 - swing) * 0.9, Math.PI * 0.9);
        c.stroke();
      }
      const target = on
        ? stanceAt(
            [
              [hit, stances.guard],
              [hit + 0.16, upended],
              [hit + 0.38, stances.down, 'fast'],
            ],
            time,
          )
        : stanceAt(
            [
              [hit, stances.guard],
              [hit + 0.05, stances.hurt, 'fast'],
              [hit + 0.4, stances.hurt],
              [hit + 0.8, stances.guard],
            ],
            time,
          );
      if (on && since > 0.05)
        drawFighter(pen, enemy, ground, stances.guard, { ...purple, alpha: 0.24 * (1 - fade) });
      drawFighter(pen, enemy + (on ? 40 * clamp(since / 0.38) : 0), ground, target, {
        ...purple,
        hurt: since > 0 && (on || since < 0.6),
        alpha: 1 - fade,
      });
      if (fade) drawFighter(pen, enemy, ground, stances.guard, { ...purple, alpha: fade });
      const pose = stanceAt(
        on
          ? [
              [0.1, stances.guard],
              [0.45, low],
              [hit - 0.1, low],
              [hit, swept, 'fast'],
              [1.35, swept],
              [2, stances.guard],
            ]
          : [
              [0.2, stances.guard],
              [0.5, stances.windUp],
              [hit - 0.08, stances.windUp],
              [hit, punch, 'fast'],
              [1.2, punch],
              [1.8, stances.guard],
            ],
        time,
      );
      drawFighter(pen, x, ground, pose, { size, sword: 0 });
      if (since > 0 && since < 0.26) drawBurst(pen, 396, on ? ground - 26 : 266, 68 * (1 - since * 1.8));
    },
  },
});
