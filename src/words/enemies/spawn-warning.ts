import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';
import type { Pen } from '../../pictures/picture';

/** Someone seen from above: a round body with a snout and eyes that show which way they face. */
function drawFromAbove(
  { c, limb }: Pen,
  x: number,
  y: number,
  facing: number,
  { size = 40, color = '#ffc93c', alpha = 1, hurt = false, held = 0, swing = 0.5 } = {},
) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  if (alpha === 1) {
    c.fillStyle = '#0004';
    c.beginPath();
    c.arc(size * 0.14, size * 0.24, size * 1.02, 0, 7);
    c.fill();
  }
  c.rotate(facing);
  if (held) {
    c.save();
    c.translate(size * 0.45, size * 0.8);
    c.rotate(swing);
    limb(
      [
        [0, 0],
        [held, 0],
      ],
      size * 0.27,
      '#eef4f7',
    );
    limb(
      [
        [0, 0],
        [1, 0],
      ],
      size * 0.5,
      color,
    );
    c.restore();
  }
  c.fillStyle = color;
  c.beginPath();
  c.arc(0, 0, size, 0.72, -0.72);
  c.lineTo(size * 1.42, 0);
  c.fill();
  for (const side of [-1, 1]) {
    if (hurt) {
      const [ex, ey] = [size * 0.52, side * size * 0.4];
      const r = size * 0.17;
      limb(
        [
          [ex - r, ey - r],
          [ex + r, ey + r],
        ],
        size * 0.1,
        '#17130f',
      );
      limb(
        [
          [ex - r, ey + r],
          [ex + r, ey - r],
        ],
        size * 0.1,
        '#17130f',
      );
      continue;
    }
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(size * 0.5, side * size * 0.4, size * 0.27, 0, 7);
    c.fill();
    c.fillStyle = '#17130f';
    c.beginPath();
    c.arc(size * 0.6, side * size * 0.38, size * 0.15, 0, 7);
    c.fill();
  }
  c.restore();
}

function drawTiles({ c }: Pen) {
  c.fillStyle = '#ffffff0b';
  for (let i = -8; i < 18; i++)
    for (let j = -8; j < 14; j++) if ((i + j) % 2) c.fillRect(i * 76, j * 76 - 6, 76, 76);
}

/** Where and when each enemy arrives. The middle one lands right on the player's way. */
const arrivals = [
  { x: 620, y: 128, at: 1.05 },
  { x: 392, y: 288, at: 1.4 },
  { x: 610, y: 400, at: 1.8 },
];
const [warnedFor, leave] = [1, 3];

export default defineWord({
  name: 'Spawn warning',
  summary: 'Floor glows before an enemy appears',
  meaning:
    'A glowing mark on the floor shows where a new enemy is about to appear, so nobody pops up out of nowhere on top of the player.',
  ask: 'Add spawn warnings: show a glowing mark on the floor for about 1 second, then make the enemy appear exactly there. Never let one pop in on the player without warning.',
  right: [
    'The mark is there first, then the enemy',
    'The enemy appears exactly on its mark',
    'Enough time to step back',
  ],
  wrong: [
    'Enemies popping in on top of you',
    'A mark so short that nobody can react',
    'A mark where a blow will land (that is an attack marker)',
  ],
  searches:
    'enemies appear out of nowhere pop in on top of me spawn marker portal summoning circle glow rune arrive wave incoming unfair teleport',
  confusedWith: ['attack-marker'],
  order: 60,
  picture: {
    kind: 'motion',
    background: '#432466',
    loop: 3.6,
    still: 1.6,
    frames: [0.3, 0.9, 1.22, 1.52, 2.3],
    draw(pen, time, on) {
      const { c, clamp, ease, mix } = pen;
      drawTiles(pen);
      for (const { x, y, at } of arrivals) {
        const soon = (time - at + warnedFor) / warnedFor;
        const fade = 1 - clamp((time - at) / 0.6);
        if (!on || soon < 0 || fade <= 0) continue;
        c.save();
        c.translate(x, y);
        c.scale(ease(soon / 0.12), ease(soon / 0.12));
        c.globalAlpha = fade;
        const glow = c.createRadialGradient(0, 0, 10, 0, 0, 112);
        glow.addColorStop(0, '#7dfff0');
        glow.addColorStop(0.7, '#2fd8e077');
        glow.addColorStop(1, '#2fd8e000');
        c.fillStyle = glow;
        c.beginPath();
        c.arc(0, 0, 112, 0, 7);
        c.fill();
        c.strokeStyle = '#8ffff2';
        c.lineWidth = 8;
        c.beginPath();
        c.arc(0, 0, 78, 0, 7);
        c.stroke();
        // The shape of whoever is coming, and a ring that turns until they arrive
        if (time < at)
          drawFromAbove(pen, 0, 0, Math.PI, { size: 44, color: '#0c4a58', alpha: 0.35 + 0.5 * soon });
        c.rotate(time * 2.4);
        c.lineWidth = 12;
        c.setLineDash([22, 21.1]);
        c.beginPath();
        c.arc(0, 0, 96, 0, 7);
        c.stroke();
        c.restore();
      }
      // Warned, the player stops short; otherwise they walk right into it
      const walk = (t: number) => -20 + 280 * t - 50 * (1 - ease(t / 0.3));
      const landed = arrivals[1]!.at;
      const hurt = !on && time > landed && time < landed + 0.75;
      const stopped = on ? Math.min(walk(time), 200) : Math.min(walk(time), 372);
      const away = on ? 34 * ease((time - 0.85) / 0.4) : 172 * ease((time - landed - 0.06) / 0.35);
      const home = ease((time - leave) / 0.55);
      const x = mix(stopped - away, -110, home);
      const spin = hurt ? Math.sin(time * 60) * 0.25 : 0;
      drawFromAbove(pen, x, 288, home > 0 ? Math.PI : spin, { size: 46, held: 66, swing: 0.1, hurt });
      for (const { x: ex, y: ey, at } of arrivals) {
        const since = time - at;
        if (since < 0) continue;
        const grown = since < 0.16 ? mix(0.3, 1.18, since / 0.16) : mix(1.18, 1, ease((since - 0.16) / 0.12));
        const size = 48 * grown * (1 - ease((time - leave - 0.1) / 0.3));
        if (since < 0.14) drawBurst(pen, ex, ey, 96, '#ffffff', 11);
        if (size > 1) drawFromAbove(pen, ex, ey, Math.atan2(288 - ey, x - ex), { size, color: '#ff5a5a' });
      }
      if (hurt && time < landed + 0.24) drawBurst(pen, 350, 288, 60, '#ffe27a');
    },
  },
});
