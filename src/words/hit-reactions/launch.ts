import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const crouched: Stance = {
  ...stances.crouch,
  hands: [
    [10, -76],
    [30, -20],
  ],
};
const uppercut: Stance = {
  ...stances.guard,
  hip: 114,
  lean: -0.06,
  feet: [
    [34, 0],
    [-30, 6],
  ],
  hands: [
    [44, 76],
    [-30, -56],
  ],
};
// Belly up, arms and legs hanging
const limp: Stance = {
  ...stances.flying,
  hip: 112,
  lean: -0.35,
  feet: [
    [-44, 22],
    [-14, 10],
  ],
  hands: [
    [-60, -44],
    [-78, -10],
  ],
  turn: 1.15,
};

export default defineWord({
  name: 'Launch',
  summary: 'Upward hit sends them flying',
  meaning:
    'An upward blow lifts the target off the ground and high into the air. The move that does it is called a launcher, and it often opens the way for more hits in midair.',
  ask: 'Make this attack a launch: an upward hit that throws the target off the ground to about one or two body heights, slowing at the top. Do not just push it backward.',
  right: ['Feet clearly leave the ground', 'Shoots up, hangs a moment, then falls'],
  wrong: [
    'An uppercut that leaves the target standing',
    'Rising at one steady speed',
    'Flying sideways (that is knockback)',
  ],
  searches:
    'launcher uppercut knock up pop-up into the air airborne lift throw upward devil may cry bayonetta shoryuken fly up toss hit upwards',
  confusedWith: ['juggle', 'knockback', 'ground-bounce', 'tumble', 'throw', 'star-ko'],
  order: 40,
  picture: {
    kind: 'motion',
    background: '#1b7fa6',
    loop: 2.9,
    still: 0.98,
    frames: [0.4, 0.58, 0.72, 1.05, 1.95],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      const [ground, size, impact, rise, high, from] = [485, 0.9, 0.55, 0.5, 250, 372];
      floor(ground);
      const since = time - impact;
      const lift = (t: number) => (on ? high * Math.max(0, 1 - (t / rise - 1) ** 2) : 0);
      const height = since > 0 && since < rise * 2 ? lift(since) : 0;
      const x = from + (on ? 45 * clamp(since / (rise * 2)) : 0);
      const target = on
        ? stanceAt(
            [
              [impact, stances.guard],
              [impact + 0.14, limp, 'fast'],
              [impact + rise * 2 - 0.12, limp],
              [impact + rise * 2, stances.down, 'fast'],
            ],
            time,
          )
        : stanceAt(
            [
              [impact, stances.guard],
              [impact + 0.05, stances.hurt, 'fast'],
              [impact + 0.2, stances.hurt],
              [impact + 0.6, stances.guard],
            ],
            time,
          );
      const fade = clamp((time - 2.5) / 0.4);
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      c.fillStyle = '#0005';
      c.beginPath();
      c.ellipse(x, ground + 10, 62 - height * 0.1, 9, 0, 0, 7);
      c.fill();
      if (height > 0) {
        drawFighter(pen, from, ground, stances.guard, { ...purple, alpha: 0.24 });
        if (height > 190)
          drawFighter(pen, from + 10, ground - 90, { ...limp, turn: 0.45 }, { ...purple, alpha: 0.3 });
        c.globalAlpha = clamp((height - 40) / 60);
        pen.arrow(
          [
            [572, 455],
            [572, 455 - height * 1.15],
          ],
          16,
        );
        c.globalAlpha = 1;
      }
      const hurt = on ? since > 0 : since > 0 && since < 0.4;
      drawFighter(pen, x, ground - height, target, { ...purple, hurt, alpha: 1 - fade });
      if (fade) drawFighter(pen, from, ground, stances.guard, { ...purple, alpha: fade });
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.38, crouched],
          [impact + 0.03, uppercut, 'fast'],
          [impact + 0.7, uppercut],
          [impact + 1.2, stances.guard],
        ],
        time,
      );
      drawFighter(pen, 248, ground, attacker, { size, sword: 0 });
      if (since >= 0 && since < 0.22) {
        c.globalAlpha = 1 - since / 0.28;
        drawBurst(pen, 334, 300, 58 + since * 150);
        c.globalAlpha = 1;
      }
    },
  },
});
