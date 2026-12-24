import { defineWord } from '../../dictionary/word';
import type { Pen } from '../../pictures/picture';

const [loop, size, left, base] = [4, 104, 172, 474];
type Kind = 'wall' | 'window' | 'door' | 'roof' | 'tower';

/** One stone piece, exactly one square big. `w` and `h` stretch it, for pieces made one by one. */
function piece({ c }: Pen, kind: Kind, x: number, y: number, w = size, h = size, turned = 0) {
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.rotate(turned);
  c.scale(w / size, h / size);
  c.translate(-size / 2, -size / 2);
  c.fillStyle = kind === 'roof' ? '#d9503c' : '#d9c39a';
  if (kind === 'roof') {
    c.fillRect(0, 52, size, 52);
    c.fillRect(0, 22, 30, 34);
    c.fillRect(37, 22, 30, 34);
    c.fillRect(74, 22, 30, 34);
  } else if (kind === 'tower') {
    c.beginPath();
    c.moveTo(-10, size);
    c.lineTo(size / 2, -34);
    c.lineTo(size + 10, size);
    c.fillStyle = '#3f6fc0';
    c.fill();
  } else c.fillRect(0, 0, size, size);
  if (kind !== 'tower' && kind !== 'roof') {
    c.fillStyle = '#b89c6c';
    for (const [bx, by, bw] of [
      [10, 14, 34],
      [60, 30, 30],
      [14, 78, 26],
      [66, 82, 30],
    ] as const)
      c.fillRect(bx, by, bw, 9);
  }
  c.fillStyle = '#3a2a22';
  if (kind === 'window') {
    c.beginPath();
    c.roundRect(34, 26, 36, 56, [18, 18, 0, 0]);
    c.fill();
  }
  if (kind === 'door') {
    c.beginPath();
    c.roundRect(20, 18, 64, 86, [32, 32, 0, 0]);
    c.fill();
  }
  c.strokeStyle = '#3a2a22';
  c.lineWidth = 5;
  if (kind !== 'tower' && kind !== 'roof') c.strokeRect(2, 2, size - 4, size - 4);
  c.restore();
}

/** What goes where, bottom row first: column, row from the ground, and piece. */
const castle: [number, number, Kind][] = [
  [0, 0, 'wall'],
  [1, 0, 'wall'],
  [2, 0, 'door'],
  [3, 0, 'wall'],
  [0, 1, 'window'],
  [1, 1, 'roof'],
  [2, 1, 'roof'],
  [3, 1, 'window'],
  [0, 2, 'tower'],
  [3, 2, 'tower'],
];
/** How far each hand-made piece misses: x, y, extra width, extra height, turn. */
const misses = [
  [-16, 0, 14, 0, 0],
  [6, 16, -10, -16, 0],
  [0, -14, 6, 14, 0.03],
  [16, 10, 12, -10, 0],
  [-4, -12, -14, 4, -0.06],
  [8, 14, -18, -4, 0.05],
  [2, -20, 10, -2, -0.05],
  [26, 2, -6, 12, 0.07],
  [-14, -14, 10, 6, -0.09],
  [30, -10, -18, 10, 0.1],
] as const;

export default defineWord({
  name: 'Modular pieces',
  summary: 'A few parts snap together anywhere',
  meaning:
    'Buildings and levels are made from a small set of parts whose sizes fit one grid: wall, corner, door, roof. They always line up, so a few parts can make endless places.',
  ask: 'Build it from modular pieces: make a small kit of wall, window, door, roof and tower parts sized to one shared grid, with edges that match, and assemble everything from copies of them.',
  right: ['Edges meet with no gaps', 'The same few parts used again and again'],
  wrong: [
    'Gaps and overlaps where parts meet',
    'Every wall made separately in its own size',
    'Obvious repeats with nothing to break them up',
  ],
  searches:
    'building blocks kit tileset snap grid lego level design reusable walls gaps between walls do not line up assets skyrim dungeon',
  confusedWith: [
    'kitbashing',
    'toy-bricks',
    'panel-lines',
    'graybox',
    'bsp-dungeon',
    'wave-function-collapse',
    'trim-sheet',
  ],
  order: 58,
  picture: {
    kind: 'motion',
    background: '#4c8a6e',
    loop,
    still: 2.9,
    frames: [0.3, 0.9, 1.5, 2.1, 2.9],
    draw(pen, time, on) {
      const { c, floor, ease, mix } = pen;
      floor(base);
      if (on) {
        c.strokeStyle = '#ffffff45';
        c.lineWidth = 3;
        c.setLineDash([8, 9]);
        c.beginPath();
        for (let i = 0; i <= 4; i++) {
          c.moveTo(left + i * size, base);
          c.lineTo(left + i * size, base - size * 4);
        }
        for (let i = 1; i <= 4; i++) {
          c.moveTo(left, base - i * size);
          c.lineTo(left + 4 * size, base - i * size);
        }
        c.stroke();
        c.setLineDash([]);
      }
      const leaving = ease((time - 3.6) / 0.35);
      c.globalAlpha = 1 - leaving;
      for (const [i, [column, row, kind]] of castle.entries()) {
        const part = ease((time - 0.05 - i * 0.22) / 0.3);
        if (part <= 0) continue;
        const [dx, dy, dw, dh, turned] = on ? [0, 0, 0, 0, 0] : misses[i]!;
        const x = left + column * size + dx;
        const y = mix(-160, base - (row + 1) * size + dy, part);
        piece(pen, kind, x, y, size + dw, size + dh, turned);
      }
      c.globalAlpha = 1;
    },
  },
});
