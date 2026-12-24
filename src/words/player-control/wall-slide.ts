import { defineWord } from '../../dictionary/word';
import { blendStance, drawFighter, fighterPoints, scatter, stances, type Stance } from '../../pictures/fight';

const clinging: Stance = {
  ...stances.guard,
  hip: 112,
  lean: -0.16,
  feet: [
    [58, 52],
    [56, 6],
  ],
  hands: [
    [72, 38],
    [70, 6],
  ],
};
const falling: Stance = { ...stances.jump, lean: 0.05 };

export default defineWord({
  name: 'Wall slide',
  summary: 'Slips slowly down a wall',
  meaning:
    'Pressing against a wall while falling makes the character cling and slip down slowly, with dust at the hands and feet, instead of dropping past it.',
  ask: 'Add a wall slide: while the player falls and pushes toward a wall, limit fall speed to about a fifth of normal, with a clinging pose and dust. Do not stop completely.',
  right: ['Hands and feet touch the wall', 'Steady, slow descent', 'Scrape marks and dust above'],
  wrong: [
    'Dropping past the wall at full speed',
    'Sticking to the wall without moving (that is a wall cling)',
    'Sliding slowly in the falling pose, away from the wall',
  ],
  searches:
    'cling grip stick to wall slow fall climb down scrape friction ninja megaman hollow knight wall hang dust descend',
  confusedWith: ['wall-jump', 'ledge-grab', 'fall-gravity', 'wall-run'],
  order: 70,
  picture: {
    kind: 'motion',
    background: '#1e5f86',
    loop: 3,
    still: 1.75,
    frames: [0.25, 0.5, 0.66, 0.85, 2.1],
    draw(pen, time, on) {
      const { c, ease, clamp, mix } = pen;
      const [wall, touches, size] = [500, 0.42, 0.85];
      const x = wall - 60;
      c.fillStyle = '#0a2638';
      c.fillRect(wall, -900, 1400, 2400);
      c.fillStyle = '#ffffff12';
      for (let i = 0; i < 9; i++) c.fillRect(wall + (i % 2 ? 0 : 90), i * 62, 86, 56);
      const at = (t: number): [number, number] => {
        const s = t - touches;
        if (s < 0) return [x + s * 520, 262 + 150 * s + 1000 * s * s];
        if (!on) return [x, 262 + 150 * s + 1000 * s * s];
        // Quickly slowed from falling speed, then steady
        return [x, 262 + 94 * s + 14 * (1 - Math.exp(-s * 12))];
      };
      const [px, y] = at(time);
      // Where it is at equal moments: close together is slow
      c.fillStyle = `rgba(255, 255, 255, ${0.69 * clamp((3 - time) / 0.25)})`;
      for (let s = 0; s < 2.5; s += 0.2) {
        const [, dot] = at(touches + s);
        if (dot - 110 < 500 && touches + s <= time + 0.02) {
          c.beginPath();
          c.arc(x - 128, dot - 115, 8, 0, 7);
          c.fill();
        }
      }
      const grip = on ? ease((time - touches + 0.08) / 0.12) : 0;
      const pose = blendStance(falling, clinging, grip);
      const { hand } = fighterPoints(px, y, pose, { size, sword: 0 });
      if (on && time > touches) {
        const [, first] = at(touches);
        c.strokeStyle = '#e9f6ff';
        c.lineCap = 'round';
        for (const [across, up, wide] of [
          [5, y - hand[1], 9],
          [17, y - hand[1] - 28, 7],
          [7, 52, 8],
        ] as const) {
          c.globalAlpha = 0.75 * clamp((3 - time) / 0.25);
          c.lineWidth = wide;
          c.beginPath();
          c.moveTo(wall + across, first - up);
          c.lineTo(wall + across, y - up);
          c.stroke();
        }
        c.globalAlpha = 1;
      }
      const fade = on ? clamp((3 - time) / 0.25) : 1;
      if (on)
        for (let i = 0; i < 40; i++) {
          const born = touches + i * 0.06;
          const age = (time - born) / 0.65;
          if (age <= 0 || age >= 1) continue;
          const [, then] = at(born);
          c.fillStyle = `rgba(225, 242, 252, ${0.85 * (1 - age) * fade})`;
          c.beginPath();
          c.arc(
            wall - 8 - age * 70 * scatter(i),
            then - (i % 2 ? 54 : y - hand[1]) - age * 70,
            mix(9, 25, age),
            0,
            7,
          );
          c.fill();
        }
      drawFighter(pen, px, y, pose, { size, sword: 0, alpha: fade * clamp(time / 0.15) });
    },
  },
});
