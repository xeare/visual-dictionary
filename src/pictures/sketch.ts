/** Small 2D shapes and props for motion pictures: maps, platforms, menus and rewards. */
import { stances, type Stance } from './fight';

type Canvas = CanvasRenderingContext2D;
export type Point = [x: number, y: number];

export const ink = '#17130f';
export const enemyRed = '#e8503a';

export function rect(c: Canvas, x: number, y: number, w: number, h: number, color: string, corner = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, Math.max(0, w), Math.max(0, h), corner);
  c.fill();
}

export function disc(c: Canvas, x: number, y: number, radius: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, Math.max(0, radius), 0, 7);
  c.fill();
}

/** The outline of a circle, or part of one. */
export function hoop(
  c: Canvas,
  x: number,
  y: number,
  radius: number,
  width: number,
  color: string,
  from = 0,
  to = Math.PI * 2,
) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.arc(x, y, Math.max(0, radius), from, to);
  c.stroke();
}

export function line(c: Canvas, points: Point[], width: number, color: string, dash: number[] = []) {
  c.save();
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = 'round';
  c.setLineDash(dash);
  c.beginPath();
  for (const point of points) c.lineTo(...point);
  c.stroke();
  c.restore();
}

export function shape(c: Canvas, points: Point[], color: string) {
  c.fillStyle = color;
  c.beginPath();
  for (const point of points) c.lineTo(...point);
  c.fill();
}

/** Words on the picture. `edge` draws a dark rim, for text over a busy background. */
export function write(
  c: Canvas,
  words: string,
  x: number,
  y: number,
  size: number,
  color = '#fff',
  { align = 'center', edge = false }: { align?: CanvasTextAlign; edge?: boolean } = {},
) {
  c.save();
  c.font = `800 ${size}px "Figtree Variable", system-ui, sans-serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  if (edge) {
    c.strokeStyle = ink;
    c.lineWidth = size * 0.24;
    c.lineJoin = 'round';
    c.strokeText(words, x, y);
  }
  c.fillStyle = color;
  c.fillText(words, x, y);
  c.restore();
}

/** Where someone walking a path is once `part` of its length, 0 to 1, is behind them, and which way they face. */
export function along(path: Point[], part: number): [x: number, y: number, facing: number] {
  const lengths = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i]![0], y - path[i]![1]));
  let left = Math.min(1, Math.max(0, part)) * lengths.reduce((sum, length) => sum + length, 0);
  for (const [i, length] of lengths.entries()) {
    const [[ax, ay], [bx, by]] = [path[i]!, path[i + 1]!];
    if (left <= length || i === lengths.length - 1) {
      const way = length ? Math.min(1, left / length) : 0;
      return [ax + (bx - ax) * way, ay + (by - ay) * way, Math.atan2(by - ay, bx - ax)];
    }
    left -= length;
  }
  return [...(path[0] ?? [0, 0]), 0] as [number, number, number];
}

/** A point on a jump that rises `height` above the straight line between its ends. */
export function hop([ax, ay]: Point, [bx, by]: Point, height: number, part: number): Point {
  const t = Math.min(1, Math.max(0, part));
  return [ax + (bx - ax) * t, ay + (by - ay) * t - 4 * height * t * (1 - t)];
}

/** Rooms and corridors seen from above. Where they overlap, they open into each other. */
export function plan(
  c: Canvas,
  rooms: [x: number, y: number, w: number, h: number][],
  floor: string,
  wall: string,
) {
  for (const [x, y, w, h] of rooms) rect(c, x - 14, y - 14, w + 28, h + 28, wall, 6);
  for (const [x, y, w, h] of rooms) rect(c, x, y, w, h, floor);
}

export function coin(c: Canvas, x: number, y: number, radius: number, turn = 1) {
  c.save();
  c.translate(x, y);
  c.scale(Math.max(0.15, Math.abs(turn)), 1);
  disc(c, 0, 0, radius, '#b9770e');
  disc(c, 0, 0, radius * 0.84, '#ffd23c');
  rect(c, -radius * 0.16, -radius * 0.45, radius * 0.32, radius * 0.9, '#d9961c', radius * 0.1);
  c.restore();
}

/** A chest standing on `ground`. `open` runs from 0 to 1. */
export function chest(c: Canvas, x: number, ground: number, size = 120, open = 0) {
  const s = size / 120;
  c.save();
  c.translate(x, ground);
  c.scale(s, s);
  // The lid tips back: its front gets shorter as its dark inside comes up behind it.
  if (open > 0) rect(c, -60, -66 - 62 * open, 120, 62 * open + 4, '#b9672c', 10);
  if (open > 0) rect(c, -48, -66 - 50 * open, 96, 50 * open + 4, '#3a1c0c', 6);
  const front = 42 * Math.max(0, 1 - open * 2);
  if (front > 0) {
    rect(c, -60, -106 - 20 * open, 120, front + 20 * open, '#b9672c', 10);
    for (const x of [-48, 36]) rect(c, x, -106 - 20 * open, 12, front, '#ffcf4a');
  }
  rect(c, -60, -66, 120, 66, '#8f4b1e', 6);
  rect(c, -48, -66, 12, 66, '#ffcf4a');
  rect(c, 36, -66, 12, 66, '#ffcf4a');
  rect(c, -13, -78, 26, 30, '#ffe08a', 5);
  disc(c, 0, -62, 5, '#3a1c0c');
  c.restore();
}

export type Item = 'sword' | 'potion' | 'shield' | 'key' | 'gem' | 'apple';

/** An inventory item about `size` across, centered. */
export function item(c: Canvas, kind: Item, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size / 100, size / 100);
  if (kind === 'sword') {
    c.rotate(0.78);
    rect(c, -8, -56, 16, 74, '#eef4f7', 7);
    rect(c, -25, 14, 50, 11, '#d9961c', 4);
    rect(c, -6, 22, 12, 30, '#7a4522', 5);
  } else if (kind === 'potion') {
    rect(c, -11, -46, 22, 34, '#d9eef5', 4);
    rect(c, -14, -52, 28, 13, '#8f5a2c', 4);
    disc(c, 0, 14, 35, '#d9eef5');
    disc(c, 0, 16, 28, '#ec3f6c');
    disc(c, -10, 6, 7, '#ffffffb0');
  } else if (kind === 'shield') {
    const half = (s: number): Point[] => [
      [0, -46 * s],
      [40 * s, -34 * s],
      [36 * s, 10 * s],
      [0, 48 * s],
      [-36 * s, 10 * s],
      [-40 * s, -34 * s],
    ];
    shape(c, half(1), '#dfe8ee');
    shape(c, half(0.78), '#3f7fd0');
    rect(c, -6, -34, 12, 68, '#dfe8ee');
  } else if (kind === 'key') {
    c.rotate(0.6);
    hoop(c, 0, -26, 17, 11, '#ffcf3c');
    rect(c, -6, -10, 12, 58, '#ffcf3c', 3);
    rect(c, 0, 20, 24, 10, '#ffcf3c', 2);
    rect(c, 0, 37, 18, 10, '#ffcf3c', 2);
  } else if (kind === 'gem') {
    shape(
      c,
      [
        [-24, -34],
        [24, -34],
        [44, -8],
        [0, 44],
        [-44, -8],
      ],
      '#2fc7a4',
    );
    shape(
      c,
      [
        [-24, -34],
        [24, -34],
        [14, -8],
        [-14, -8],
      ],
      '#a5f5e0',
    );
    shape(
      c,
      [
        [-14, -8],
        [14, -8],
        [0, 44],
      ],
      '#63e2c5',
    );
  } else {
    disc(c, -13, 10, 29, '#e23c32');
    disc(c, 13, 10, 29, '#e23c32');
    rect(c, -3, -42, 7, 28, '#6b3f1d', 3);
    c.fillStyle = '#6fc04a';
    c.beginPath();
    c.ellipse(18, -32, 17, 8, -0.4, 0, 7);
    c.fill();
  }
  c.restore();
}

/** A mouse pointer whose tip is at x, y. */
export function pointer(c: Canvas, x: number, y: number, size = 1) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.lineJoin = 'round';
  c.strokeStyle = ink;
  c.lineWidth = 9;
  c.fillStyle = '#fff';
  c.beginPath();
  for (const point of [
    [0, 0],
    [0, 50],
    [12, 39],
    [21, 59],
    [31, 54],
    [22, 35],
    [38, 34],
  ] as Point[])
    c.lineTo(...point);
  c.closePath();
  c.stroke();
  c.fill();
  c.restore();
}

/** A simple round tree seen from the side, `tall` from ground to top. */
export function tree(c: Canvas, x: number, ground: number, tall: number, leaves = '#3f8f4f') {
  rect(c, x - tall * 0.05, ground - tall * 0.5, tall * 0.1, tall * 0.5, '#6d4426');
  disc(c, x, ground - tall * 0.68, tall * 0.32, leaves);
}

/** A little house, for maps and building games, seen from the front with its feet at `ground`. */
export function house(
  c: Canvas,
  x: number,
  ground: number,
  size: number,
  wall = '#f0dcb4',
  roof = '#d2553a',
) {
  const s = size / 100;
  rect(c, x - 40 * s, ground - 55 * s, 80 * s, 55 * s, wall);
  shape(
    c,
    [
      [x - 52 * s, ground - 52 * s],
      [x, ground - 98 * s],
      [x + 52 * s, ground - 52 * s],
    ],
    roof,
  );
  rect(c, x - 12 * s, ground - 34 * s, 24 * s, 34 * s, '#7a4a2a');
}

/** One moment of a run. A full cycle, both legs, is 1. */
export function runningStance(cycle: number, bounce = 1): Stance {
  const a = cycle * Math.PI * 2;
  const foot = (turn: number): Point => [Math.cos(turn) * 56 - 4, Math.max(0, Math.sin(turn)) * 46 * bounce];
  const hand = (turn: number): Point => [Math.cos(turn) * 52, -44 + Math.abs(Math.cos(turn)) * 14];
  return {
    ...stances.run,
    hip: 100 + Math.abs(Math.sin(a)) * 8,
    lean: 0.28,
    feet: [foot(a), foot(a + Math.PI)],
    hands: [hand(a + Math.PI), hand(a)],
  };
}
