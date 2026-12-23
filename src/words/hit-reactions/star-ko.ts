import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const uppercut: Stance = {
  ...stances.strike,
  hip: 112,
  lean: 0.02,
  hands: [
    [56, 72],
    [-34, -56],
  ],
};

export default defineWord({
  name: 'Star KO',
  summary: 'Blasted into the sky, a twinkle',
  meaning:
    'The hit is so strong that the target flies off into the distance, spinning and shrinking to a dot, and ends as a small star that twinkles once. A cheerful way to show a total defeat.',
  ask: 'Add a star KO: launch the defeated target up and away from the camera, spinning and shrinking to a dot in about one second, wait a beat, then show one small twinkle where it vanished.',
  right: ['Shrinks smoothly into the distance', 'A short wait, then a single twinkle'],
  wrong: [
    'Simply sliding off the edge of the screen',
    'Fading away in place (that is dissolve)',
    'Falling back down (that is a launch)',
  ],
  searches:
    'team rocket blasting off again smash bros flying into the distance twinkle star sky knocked out of the park vanish ding cartoon defeat',
  confusedWith: ['launch', 'tumble', 'dissolve'],
  order: 42,
  picture: {
    kind: 'motion',
    background: '#4f86d9',
    loop: 3.4,
    still: 1.85,
    frames: [0.3, 0.58, 0.85, 1.15, 1.9],
    draw(pen, time, on) {
      const { c, floor, clamp, mix } = pen;
      const [ground, size, hit, gone, from] = [470, 1, 0.5, 1.5, 330];
      c.fillStyle = '#ffffff55';
      for (const [x, y, r] of [
        [90, 120, 34],
        [130, 104, 44],
        [180, 124, 32],
        [455, 230, 26],
        [490, 216, 34],
        [528, 232, 24],
      ] as const) {
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      }
      floor(ground);
      const since = time - hit;
      const fade = clamp((time - 2.8) / 0.4);
      const purple = { facing: -1, colors: fighterColors.purple, sword: 0 } as const;
      // Middle of the body on its way out. Distance shrinks both its size and its speed.
      const away = (part: number) => {
        const near = 1 / (1 + 11 * part ** 1.3);
        return { x: mix(646, from, near), y: mix(66, ground - 120, near), scale: near * (1 - part ** 6) };
      };
      const flying = (part: number, alpha: number) => {
        const { x, y, scale } = away(part);
        const pose = { ...stances.flying, turn: 0.5 + part * 15 };
        drawFighter(pen, x, y + pose.hip * size * scale, pose, {
          ...purple,
          size: size * scale,
          alpha,
          hurt: true,
        });
      };
      if (on && since > 0) {
        const part = clamp(since / (gone - hit));
        if (time < 2.5) {
          const trail = 1 - clamp((time - 1.9) / 0.6);
          // A thinning streak behind it
          c.fillStyle = `rgba(255, 255, 255, ${0.4 * trail})`;
          c.beginPath();
          const steps = Array.from({ length: 25 }, (_, i) => away((i / 24) * part));
          for (const { x, y, scale } of steps) c.lineTo(x - 24 * scale, y - 34 * scale);
          for (const { x, y, scale } of steps.toReversed()) c.lineTo(x + 24 * scale, y + 34 * scale);
          c.fill();
          for (const ghost of [0.07, 0.2]) if (part > ghost + 0.08) flying(ghost, 0.6 * trail);
        }
        if (part < 1) flying(part, 1);
        const shine = clamp((time - 1.66) / 0.14) * (1 - clamp((time - 2.05) / 0.3));
        if (shine > 0) {
          c.save();
          c.translate(646, 66);
          c.rotate((time - 1.66) * 0.9);
          c.fillStyle = '#fffbe0';
          c.beginPath();
          for (let i = 0; i < 8; i++) {
            const reach = (i % 2 ? 11 : 66) * shine;
            c.lineTo(Math.cos((i * Math.PI) / 4) * reach, Math.sin((i * Math.PI) / 4) * reach);
          }
          c.fill();
          c.restore();
        }
      } else {
        const pose = stanceAt(
          [
            [hit, stances.guard],
            [hit + 0.05, stances.hurt, 'fast'],
            [1.1, stances.hurt],
            [1.6, stances.guard],
          ],
          time,
        );
        drawFighter(pen, from, ground, pose, { ...purple, size, hurt: since > 0 && time < 1.3 });
      }
      if (on && fade) drawFighter(pen, from, ground, stances.guard, { ...purple, size, alpha: fade });
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.36, stances.crouch],
          [hit + 0.02, uppercut, 'fast'],
          [1.6, uppercut],
          [2.2, stances.guard],
        ],
        time,
      );
      drawFighter(pen, 200, ground, attacker, { size, sword: 0 });
      if (since > 0 && since < 0.24) drawBurst(pen, 300, 262, (on ? 110 : 64) * (1 - since * 2));
    },
  },
});
