import { defineWord } from '../../dictionary/word';
import { drawFighter, scatter, stances, type Stance } from '../../pictures/fight';

const proud: Stance = {
  ...stances.guard,
  hip: 110,
  lean: -0.05,
  feet: [
    [40, 0],
    [-40, 0],
  ],
  hands: [
    [46, -56],
    [-50, -54],
  ],
};

export default defineWord({
  name: 'Aura',
  summary: 'Soft glow rising around someone',
  meaning:
    'Wispy light surrounds a character and drifts upward for as long as a power or status lasts, so you can see at a glance who is powered up, blessed or poisoned.',
  ask: 'Add an aura: soft, wispy light hugging the whole body and rising off it for as long as the power lasts. Keep the body itself clear, and do not use a hard-edged bubble.',
  right: ['Follows the shape of the body', 'Soft edge that moves upward', 'Stays on until the power ends'],
  wrong: [
    'A crisp thin line (that is an outline highlight)',
    'A bubble around them (that is an energy shield)',
    'So thick you cannot see the character',
  ],
  searches:
    'super saiyan power up glow around character flames energy buff status poison holy boss elite rare enemy surrounding light ki chakra',
  confusedWith: [
    'outline-highlight',
    'energy-shield',
    'bloom',
    'charge-up',
    'enrage',
    'aurora',
    'level-up-burst',
  ],
  order: 133,
  picture: {
    kind: 'motion',
    background: '#4a2168',
    loop: 3.2,
    still: 1.4,
    frames: [0.3, 0.75, 1.3, 1.9, 2.95],
    draw(pen, time, on) {
      const { floor, ease } = pen;
      const [x, ground, size] = [380, 486, 1.2];
      floor(ground);
      const stance = { ...proud, hip: 114 + 2 * Math.sin((time / 3.2) * Math.PI * 4) };
      const power = on ? ease((time - 0.5) / 0.35) * (1 - ease((time - 2.55) / 0.35)) : 0;
      const light = (color: string, dx: number, up: number, alpha: number) =>
        drawFighter(pen, x + dx, ground - up, stance, {
          size,
          alpha: alpha * power,
          sword: 0,
          colors: [color, color, color],
        });
      if (power > 0) {
        const { c } = pen;
        // Wisps that start along the body and curl upward
        for (let i = 0; i < 54; i++) {
          const part = (time / 1.6 + scatter(i)) % 1;
          const side = (i % 2 ? 1 : -1) * (20 + 84 * scatter(i + 40));
          const from = 10 + 210 * scatter(i + 80) * (1 - Math.abs(side) / 260);
          const wide = (24 + 20 * scatter(i + 120)) * Math.sin(Math.PI * Math.min(1, part * 1.1 + 0.08));
          if (wide <= 0) continue;
          const up = from + part * 170;
          const spine = (p: number): [number, number] => [
            x + side * (1 - 0.35 * part - 0.3 * p) + 16 * Math.sin(p * 3 + part * 6 + i),
            ground - up - p * 170,
          ];
          c.fillStyle = `rgba(${90 + 90 * scatter(i + 160)}, 255, 190, ${0.5 * power * (1 - part)})`;
          c.beginPath();
          for (let j = 0; j <= 12; j++) {
            const [sx, sy] = spine(j / 12);
            c.lineTo(sx - wide * Math.sin(Math.PI * (j / 12) ** 0.55), sy);
          }
          for (let j = 12; j >= 0; j--) {
            const [sx, sy] = spine(j / 12);
            c.lineTo(sx + wide * Math.sin(Math.PI * (j / 12) ** 0.55), sy);
          }
          c.fill();
        }
        for (let i = 0; i < 30; i++) {
          const angle = i * 2.39996;
          const far = 6 + 40 * Math.sqrt((i + 0.5) / 30);
          light('#7dffb8', Math.cos(angle) * far, Math.sin(angle) * far + 6, 0.075);
        }
      }
      drawFighter(pen, x, ground, stance, { size, sword: 0 });
    },
  },
});
