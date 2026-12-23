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

const [middleX, middleY, orbit, loop, shotSpeed] = [380, 260, 190, 3.6, 460];

export default defineWord({
  name: 'Circle strafing',
  summary: 'Circles while always facing you',
  meaning:
    'Moving sideways around a target in a circle while always facing it. You keep aiming and attacking while you are hard to hit.',
  ask: 'Add circle strafing: while locked on, orbit the target at a steady distance and always face it, stepping sideways. Do not turn the body toward the walking direction.',
  right: ['The face always points at the target', 'Steps go sideways', 'The distance stays the same'],
  wrong: [
    'Facing the way they walk, so shots miss',
    'Drifting closer with every step',
    'Backing straight away (that is kiting)',
  ],
  searches:
    'lock-on lock on orbit around enemy keep facing target sideways walk strafe circling dark souls zelda z-targeting run around shooter move sideways aim',
  confusedWith: ['kiting', 'attack-tokens', 'backstab'],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#7c2a5c',
    loop,
    still: 2.44,
    frames: [0.3, 1, 1.7, 2.4, 3.1],
    draw(pen, time, on) {
      const { c, arrow, limb } = pen;
      drawTiles(pen);
      const angle = (t: number) => (t / loop) * Math.PI * 2 - 0.6;
      const place = (t: number): [number, number] => [
        middleX + Math.cos(angle(t)) * orbit,
        middleY + Math.sin(angle(t)) * orbit,
      ];
      const facing = (t: number) => angle(t) + (on ? Math.PI : Math.PI / 2);
      c.strokeStyle = '#ffffff55';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.setLineDash([4, 20]);
      c.beginPath();
      c.arc(middleX, middleY, orbit, 0, 7);
      c.stroke();
      c.setLineDash([]);
      for (const ago of [0.96, 0.64, 0.32])
        drawFromAbove(pen, ...place(time - ago), facing(time - ago), {
          size: 46,
          alpha: 0.5 - ago * 0.36,
        });
      // The way they walk
      arrow(
        Array.from({ length: 8 }, (_, i) => place(time + 0.36 + i * 0.045)),
        10,
      );
      // Shots leave wherever the face points
      const every = loop / 15;
      const first = Math.floor(time / every) * every;
      const hits: [number, number][] = [];
      for (let i = 0; i < 7; i++) {
        const fired = first - i * every;
        const flown = (time - fired) * shotSpeed + 62;
        const reach = orbit - 66;
        const [sx, sy] = place(fired);
        const [dx, dy] = [Math.cos(facing(fired)), Math.sin(facing(fired))];
        if (on && flown > reach) {
          if (flown < reach + 50) {
            hits.push([sx + dx * reach, sy + dy * reach]);
          }
          continue;
        }
        limb(
          [
            [sx + dx * (flown - 26), sy + dy * (flown - 26)],
            [sx + dx * flown, sy + dy * flown],
          ],
          18,
          '#fff3b0',
        );
      }
      drawFromAbove(pen, middleX, middleY, angle(time - 0.25), { size: 64, color: '#4fd0c0' });
      drawFromAbove(pen, ...place(time), facing(time), { size: 50 });
      for (const [x, y] of hits) drawBurst(pen, x, y, 46);
    },
  },
});
