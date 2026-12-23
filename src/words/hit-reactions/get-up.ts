import { defineWord } from '../../dictionary/word';
import { drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

// Sitting, one hand behind on the floor
const sitting: Stance = {
  ...stances.guard,
  hip: 28,
  lean: -0.35,
  feet: [
    [98, 0],
    [66, 0],
  ],
  hands: [
    [50, -34],
    [-26, -88],
  ],
};
// One knee down, pushing off the other
const kneeling: Stance = {
  ...stances.guard,
  hip: 60,
  lean: 0.5,
  feet: [
    [46, 0],
    [-62, 4],
  ],
  hands: [
    [22, -52],
    [44, -84],
  ],
};

export default defineWord({
  name: 'Get-up',
  summary: 'Climbs back onto its feet',
  meaning:
    'How a knocked-down character rises again: sit up, one knee, stand. In fighting games it is called wake-up. The opponent can see it coming and plan for that moment.',
  ask: 'Add a get-up animation after a knockdown: sit up, push off one knee, then stand on guard, in about 0.8 to 1.2 seconds. Do not pop from lying to standing in one frame.',
  right: ['Clear steps: sit, kneel, stand', 'Hands and knees push against the floor', 'Ends ready to fight'],
  wrong: [
    'Lying one moment, standing the next',
    'Rising stiff like a raised plank',
    'Falling down (that is a knockdown)',
  ],
  searches:
    'wake-up wakeup rise okizeme stand up again stand back up from the ground recover after falling snaps upright teleports to standing getting up',
  confusedWith: ['knockdown', 'crumple', 'ragdoll', 'air-recovery'],
  order: 65,
  picture: {
    kind: 'motion',
    background: '#14503a',
    loop: 3.2,
    still: 1.42,
    frames: [0.6, 1.02, 1.42, 1.75, 2.4],
    draw(pen, time, on) {
      const { c, floor, clamp, mix } = pen;
      const [ground, size] = [455, 1.1];
      floor(ground);
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      const fade = clamp((time - 2.8) / 0.4);
      const [lyingX, standingX] = [500, 470];
      const moved = on ? clamp((time - 0.7) / 1.2) : time < 1.1 ? 0 : 1;
      const x = mix(lyingX, standingX, moved);
      const target = on
        ? stanceAt(
            [
              [0.65, stances.down],
              [0.98, sitting],
              [1.08, sitting],
              [1.36, kneeling],
              [1.48, kneeling],
              [1.95, stances.guard],
            ],
            time,
          )
        : time < 1.1
          ? stances.down
          : stances.guard;
      if (on && time > 1.15) {
        drawFighter(pen, lyingX, ground, stances.down, { ...purple, alpha: 0.3 * (1 - fade) });
        const shown = clamp((time - 1.15) / 0.2) * clamp((2.3 - time) / 0.3);
        c.globalAlpha = shown;
        pen.arrow(
          [
            [690, 385],
            [686, 320],
            [664, 255],
            [622, 200],
          ],
          15,
        );
        c.globalAlpha = 1;
      }
      drawFighter(pen, x, ground, target, { ...purple, hurt: time < 0.7, alpha: 1 - fade });
      if (fade) drawFighter(pen, lyingX, ground, stances.down, { ...purple, hurt: true, alpha: fade });
      // The other one waits, out of reach
      const breath = Math.sin((time / 3.2) * Math.PI * 4) * 3;
      drawFighter(pen, 105, ground, { ...stances.guard, hip: 105 + breath }, { size, sword: 0 });
    },
  },
});
