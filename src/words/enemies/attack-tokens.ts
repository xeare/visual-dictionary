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

const [middleX, middleY, ring, turnLasts] = [380, 260, 196, 1.8];

/** How far into its attack an enemy is: closeness from 0 to 1, and the angle of its club. */
function attack({ ease, mix }: Pen, since: number) {
  const near = ease((since - 0.15) / 0.4) - ease((since - 1.05) / 0.4);
  const swing = mix(mix(0.5, 1.5, ease((since - 0.3) / 0.35)), -0.75, ease((since - 0.7) / 0.13));
  return { near, swing: mix(swing, 0.5, ease((since - 1.05) / 0.4)) };
}

function drawToken({ c }: Pen, x: number, y: number, size: number) {
  c.fillStyle = '#17130f';
  c.beginPath();
  c.arc(x, y, size + 5, 0, 7);
  c.fill();
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(x, y, size, 0, 7);
  c.fill();
  c.fillStyle = '#ff4a3a';
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const reach = size * (i % 2 ? 0.36 : 0.82);
    c.lineTo(x + Math.sin((i * Math.PI) / 5) * reach, y - Math.cos((i * Math.PI) / 5) * reach);
  }
  c.fill();
}

export default defineWord({
  name: 'Attack tokens',
  summary: 'Surrounding enemies take turns',
  meaning:
    'Only an enemy holding a token may attack, and there are just one or two tokens. The rest circle and wait, so a crowd feels dangerous but stays fair.',
  ask: 'Add attack tokens: let only one or two enemies attack at once, about every 2 seconds. The others circle at a distance and wait; never let everyone strike together.',
  right: [
    'One or two step in, the rest keep circling',
    'The turn passes to somebody else after each attack',
    'Those waiting still look ready to fight',
  ],
  wrong: [
    'Everyone attacks at the same moment',
    'Everyone pushes onto the same spot',
    'The rest stand still as if switched off',
  ],
  searches:
    'kung fu circle battle circle everyone attacks at once take turns surrounded mob group fight unfair gang up crowd enemies wait one at a time slots',
  confusedWith: ['circle-strafing', 'flocking'],
  order: 20,
  picture: {
    kind: 'motion',
    background: '#1c5674',
    loop: turnLasts * 2,
    still: 0.86,
    frames: [0.15, 0.84, 1.7, 2.64, 3.3],
    draw(pen, time, on) {
      const { c, ease, mix } = pen;
      drawTiles(pen);
      const since = time % turnLasts;
      // Which of the six has the token now, and who gets it next
      const holder = time < turnLasts ? 0 : 2;
      const angle = (i: number) => (i * Math.PI) / 3 - 0.35 - (time / (turnLasts * 2)) * (Math.PI / 3);
      const place = (i: number, near: number): [number, number] => {
        const reach = mix(ring, 112, near);
        return [middleX + Math.cos(angle(i)) * reach, middleY + Math.sin(angle(i)) * reach];
      };
      c.strokeStyle = '#ffffff40';
      c.lineWidth = 6;
      c.setLineDash([4, 18]);
      c.lineCap = 'round';
      c.beginPath();
      c.arc(middleX, middleY, ring, 0, 7);
      c.stroke();
      c.setLineDash([]);
      const landed = since > 0.78 && since < 1.05;
      const knock = !on && landed ? Math.sin(time * 110) * 7 : 0;
      const next = time < turnLasts ? 2 : 1;
      const turning = ease((since - 1.35) / 0.4);
      const look = mix(angle(holder), angle(next), turning);
      drawFromAbove(pen, middleX + knock, middleY, look, {
        size: 52,
        held: 66,
        // Alone against one, the player blocks
        swing: on ? mix(0.5, -0.9, ease((since - 0.45) / 0.2) - ease((since - 1) / 0.3)) : 0.5,
        hurt: !on && landed,
      });
      for (let i = 0; i < 6; i++) {
        const attacks = !on || i === holder;
        const { near, swing } = attacks ? attack(pen, since) : { near: 0, swing: 0.5 };
        const [x, y] = place(i, near);
        const active = !on || (attacks && since < 1.45);
        drawFromAbove(pen, x, y, angle(i) + Math.PI, {
          size: 43,
          held: 58,
          swing,
          color: active ? '#ff5a4a' : '#a88be8',
        });
        if (attacks && since > 0.76 && since < 1)
          drawBurst(pen, middleX + Math.cos(angle(i)) * 60, middleY + Math.sin(angle(i)) * 52, on ? 48 : 34);
      }
      if (!on) return;
      const [fromX, fromY] = place(holder, attack(pen, since).near);
      const [toX, toY] = place(next, 0);
      const passed = ease((since - 1.45) / 0.35);
      const back = (i: number) => [Math.cos(angle(i)) * 12, Math.sin(angle(i)) * 12] as const;
      drawToken(
        pen,
        mix(fromX + back(holder)[0], toX + back(next)[0], passed),
        mix(fromY + back(holder)[1], toY + back(next)[1], passed),
        17 + 16 * passed * (1 - passed) * 4 * 0.5,
      );
    },
  },
});
