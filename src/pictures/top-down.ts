import type { Pen } from './picture';

/** Someone seen from above: a round body with a snout and eyes that show which way they face. */
export function drawFromAbove(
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

/** Floor tiles. */
export function drawTiles({ c }: Pen) {
  c.fillStyle = '#ffffff0b';
  for (let i = -8; i < 18; i++)
    for (let j = -8; j < 14; j++) if ((i + j) % 2) c.fillRect(i * 76, j * 76 - 6, 76, 76);
}

/** A small health bar centered on x, y. `left` runs from 0 to 1. */
export function drawHealth({ c }: Pen, x: number, y: number, left: number, color: string) {
  c.fillStyle = '#17130f';
  c.beginPath();
  c.roundRect(x - 60, y - 12, 120, 24, 8);
  c.fill();
  c.fillStyle = color;
  c.fillRect(x - 54, y - 6, 108 * Math.max(0, left), 12);
}
