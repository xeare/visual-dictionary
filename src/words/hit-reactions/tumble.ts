import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const loose: Stance = {
  ...stances.flying,
  hip: 112,
  lean: 0.3,
  feet: [
    [58, 34],
    [6, 14],
  ],
  hands: [
    [72, 20],
    [-20, 80],
  ],
  turn: 0,
};
const [ground, size, impact, air, from, far, high] = [475, 0.74, 0.55, 1.05, 225, 405, 225];
const turns = Math.PI * 4 + 1.57;

export default defineWord({
  name: 'Tumble',
  summary: 'Spins head over heels while flying',
  meaning:
    'A very strong hit sends the body flying, spinning head over heels out of control until it lands. The spin shows that the character is helpless.',
  ask: 'Make strong hits cause a tumble: while the target flies, spin its whole body head over heels, one to three turns, until it lands. Do not let it fly in a stiff upright pose.',
  right: ['Whole body turns over in the air', 'Harder hits spin faster', 'Stops spinning on landing'],
  wrong: [
    'Flying through the air like a cardboard cutout',
    'Spinning on after touching the ground',
    'Arms and legs loose by physics (that is a ragdoll)',
  ],
  searches:
    'spinning in the air spin cartwheel somersault head over heels rolling through the air smash bros tumbling out of control flying stiff rotate body',
  confusedWith: ['launch', 'knockback', 'ragdoll', 'juggle', 'air-recovery', 'spin-out', 'star-ko'],
  order: 55,
  picture: {
    kind: 'motion',
    background: '#3c7a2a',
    loop: 2.9,
    still: 1.27,
    frames: [0.4, 0.68, 0.95, 1.27, 1.9],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      floor(ground);
      const place = (part: number): [number, number] => [
        from + far * part,
        ground - high * 4 * part * (1 - part),
      ];
      const pose = (part: number): Stance => ({ ...loose, turn: on ? turns * part : 0.35 });
      const part = clamp((time - impact) / air);
      const fade = clamp((time - 2.5) / 0.4);
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      c.globalAlpha = 0.6 * (1 - fade);
      c.strokeStyle = '#fff';
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.setLineDash([1, 16]);
      c.beginPath();
      for (let p = 0; p < part; p += 0.01) {
        const [px, py] = place(p);
        c.lineTo(px, py - 112 * size);
      }
      c.stroke();
      c.setLineDash([]);
      c.globalAlpha = 1;
      for (const [at, alpha] of [
        [0.06, 0.26],
        [0.34, 0.34],
      ] as const)
        if (part > at + 0.16 && part < 1) drawFighter(pen, ...place(at), pose(at), { ...purple, alpha });
      const [x, y] = place(part);
      const flat = { ...stances.down, turn: on ? turns : stances.down.turn };
      const target =
        time < impact
          ? stances.guard
          : stanceAt(
              [
                [impact, { ...stances.guard, turn: pose(part).turn }],
                [impact + 0.08, pose(part)],
                [impact + air - 0.12, pose(part)],
                [impact + air, flat],
              ],
              time,
            );
      drawFighter(pen, x, y, target, { ...purple, hurt: time > impact, alpha: 1 - fade });
      if (fade) drawFighter(pen, from, ground, stances.guard, { ...purple, alpha: fade });
      if (on && part > 0.12 && part < 0.93) {
        // Two curved arrows turning with the body
        const spin = turns * part;
        for (const half of [0, Math.PI]) {
          const points: [number, number][] = [];
          for (let a = 0; a <= 1.35; a += 0.09) {
            const angle = spin + half + a - 0.3;
            points.push([x + Math.cos(angle) * 124, y - 112 * size + Math.sin(angle) * 124]);
          }
          pen.arrow(points, 9);
        }
      }
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.38, stances.windUp],
          [impact, stances.strike, 'fast'],
          [impact + 0.6, stances.strike],
          [impact + 1.2, stances.guard],
        ],
        time,
      );
      drawFighter(pen, 100, ground, attacker, { size, sword: 0 });
      const since = time - impact;
      if (since >= 0 && since < 0.22) {
        c.globalAlpha = 1 - since / 0.28;
        drawBurst(pen, 196, 365, 56 + since * 150);
        c.globalAlpha = 1;
      }
    },
  },
});
