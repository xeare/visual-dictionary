/** People who fight, for anything about attacks, hits and dodges. Built on the walking figure. */
import { drawFigure } from './figure';
import type { Pen } from './picture';

type Point = [x: number, y: number];

/** A way to stand. Forward is the way the fighter faces, and up is up, so one stance works for both sides. */
export interface Stance {
  /** Height of the hip above the ground. Standing is about 112, a crouch 80, lying down 24. */
  hip: number;
  /** Forward tilt of the upper body, in radians. */
  lean: number;
  /** Front foot, then back foot: how far forward of the hip, and how high above the ground. */
  feet: [Point, Point];
  /** Front hand, then back hand: how far forward of the shoulder, and how high above it. Arms reach 90. */
  hands: [Point, Point];
  /** Direction of the sword: 0 points forward, 1.57 straight up, -1.57 straight down, 3.14 behind. */
  sword: number;
  /** Turns the whole body around the hip: 1.57 is flat on the back, 6.28 a full backflip. */
  turn: number;
}

/** Stances to start from. Copy and change one like this: `{ ...stances.guard, lean: 0.3 }`. */
export const stances = {
  guard: {
    hip: 108,
    lean: 0.08,
    feet: [
      [30, 0],
      [-34, 0],
    ],
    hands: [
      [48, -22],
      [34, -34],
    ],
    sword: 0.9,
    turn: 0,
  },
  windUp: {
    hip: 102,
    lean: -0.28,
    feet: [
      [26, 0],
      [-44, 0],
    ],
    hands: [
      [-66, 14],
      [40, -20],
    ],
    sword: 2.3,
    turn: 0,
  },
  strike: {
    hip: 94,
    lean: 0.42,
    feet: [
      [64, 0],
      [-56, 0],
    ],
    hands: [
      [80, -20],
      [-40, -44],
    ],
    sword: -0.25,
    turn: 0,
  },
  followThrough: {
    hip: 92,
    lean: 0.5,
    feet: [
      [64, 0],
      [-56, 0],
    ],
    hands: [
      [44, -66],
      [-46, -40],
    ],
    sword: -0.95,
    turn: 0,
  },
  block: {
    hip: 100,
    lean: -0.1,
    feet: [
      [30, 0],
      [-46, 0],
    ],
    hands: [
      [46, 4],
      [40, -14],
    ],
    sword: 1.45,
    turn: 0,
  },
  hurt: {
    hip: 104,
    lean: -0.45,
    feet: [
      [38, 0],
      [-30, 0],
    ],
    hands: [
      [56, 22],
      [44, 40],
    ],
    sword: 1.1,
    turn: 0,
  },
  stagger: {
    hip: 92,
    lean: 0.55,
    feet: [
      [24, 0],
      [-44, 0],
    ],
    hands: [
      [34, -76],
      [10, -80],
    ],
    sword: -0.9,
    turn: 0,
  },
  run: {
    hip: 104,
    lean: 0.35,
    feet: [
      [58, 14],
      [-62, 26],
    ],
    hands: [
      [-46, -50],
      [50, -34],
    ],
    sword: -0.6,
    turn: 0,
  },
  crouch: {
    hip: 74,
    lean: 0.4,
    feet: [
      [34, 0],
      [-30, 0],
    ],
    hands: [
      [36, -52],
      [10, -70],
    ],
    sword: 0.2,
    turn: 0,
  },
  jump: {
    hip: 124,
    lean: 0.12,
    feet: [
      [36, 36],
      [-28, 6],
    ],
    hands: [
      [46, 34],
      [-46, 26],
    ],
    sword: 0.9,
    turn: 0,
  },
  flying: {
    hip: 120,
    lean: 0.35,
    feet: [
      [66, 52],
      [48, 84],
    ],
    hands: [
      [70, 14],
      [66, 34],
    ],
    sword: 0.6,
    turn: 0.55,
  },
  down: {
    hip: 26,
    lean: 0,
    feet: [
      [-6, -80],
      [10, -86],
    ],
    hands: [
      [24, -70],
      [10, -70],
    ],
    sword: 1.4,
    turn: 1.57,
  },
} satisfies Record<string, Stance>;

/** Blends two stances; 0 is all the first, 1 all the second. Values outside that overshoot. */
export function blendStance(a: Stance, b: Stance, amount: number): Stance {
  const mix = (from: number, to: number) => from + (to - from) * amount;
  const points = (from: [Point, Point], to: [Point, Point]) =>
    from.map(([x, y], i) => [mix(x, to[i]![0]), mix(y, to[i]![1])]) as [Point, Point];
  return {
    hip: mix(a.hip, b.hip),
    lean: mix(a.lean, b.lean),
    feet: points(a.feet, b.feet),
    hands: points(a.hands, b.hands),
    sword: mix(a.sword, b.sword),
    turn: mix(a.turn, b.turn),
  };
}

/**
 * The stance at a moment, from a list of [seconds, stance] in order. Movement between two entries
 * starts and stops softly; add 'fast' to an entry to snap to it, for the swing itself.
 */
export function stanceAt(keys: [seconds: number, stance: Stance, how?: 'fast'][], time: number): Stance {
  const next = keys.findIndex(([seconds]) => seconds > time);
  if (next === 0) return keys[0]![1];
  if (next < 0) return keys[keys.length - 1]![1];
  const [from, a] = keys[next - 1]!;
  const [to, b, how] = keys[next]!;
  const part = (time - from) / (to - from);
  return blendStance(a, b, how === 'fast' ? part ** 3 : part * part * (3 - 2 * part));
}

export const fighterColors = {
  yellow: ['#ffc93c', '#c98a1c', '#f0b428'],
  purple: ['#c86be0', '#8a3fa3', '#b557ce'],
  red: ['#f0644c', '#a83a28', '#dc5540'],
  white: ['#ffffff', '#ffffff', '#ffffff'],
} satisfies Record<string, [string, string, string]>;

export interface FighterOptions {
  facing?: 1 | -1;
  /** Any three colors, or one of `fighterColors`. */
  colors?: [near: string, far: string, arm: string];
  /** 1 is about 250 tall. Two fighters fit well at 0.9. */
  size?: number;
  alpha?: number;
  /** Length of the sword, or 0 for bare hands. */
  sword?: number;
  swordColor?: string;
  hurt?: boolean;
}

/** Where a point given as forward and up from the ground under the hip ends up on the picture. */
function placed(x: number, ground: number, stance: Stance, { facing = 1, size = 0.9 }: FighterOptions) {
  return ([forward, up]: Point): Point => {
    const [sin, cos] = [Math.sin(stance.turn), Math.cos(stance.turn)];
    const above = up - stance.hip;
    const [f, u] = [forward * cos - above * sin, forward * sin + above * cos + stance.hip];
    return [x + f * size * facing, ground - u * size];
  };
}

/** The points effects attach to: middle of the head, front hand, tip of the sword and chest. */
export function fighterPoints(x: number, ground: number, stance: Stance, options: FighterOptions = {}) {
  const { lean, hip } = stance;
  const shoulder: Point = [Math.sin(lean) * 74, hip + Math.cos(lean) * 74];
  const hand: Point = [shoulder[0] + stance.hands[0][0], shoulder[1] + stance.hands[0][1]];
  const reach = options.sword ?? 130;
  const place = placed(x, ground, stance, options);
  return {
    head: place([shoulder[0] + Math.sin(lean) * 44 + 4, shoulder[1] + Math.cos(lean) * 44]),
    chest: place([shoulder[0] * 0.7, hip + Math.cos(lean) * 52]),
    hand: place(hand),
    tip: place([hand[0] + Math.cos(stance.sword) * reach, hand[1] + Math.sin(stance.sword) * reach]),
  };
}

/** Draws a fighter standing on `ground` with the hip above `x`. Raise `ground` to lift them into the air. */
export function drawFighter(
  pen: Pen,
  x: number,
  ground: number,
  stance: Stance,
  options: FighterOptions = {},
) {
  const {
    facing = 1,
    size = 0.9,
    alpha = 1,
    sword = 130,
    swordColor = '#eef4f7',
    colors = fighterColors.yellow,
    hurt = false,
  } = options;
  const { c } = pen;
  const { hip, lean } = stance;
  const shoulder: Point = [Math.sin(lean) * 74, -Math.cos(lean) * 74];
  const foot = ([forward, up]: Point): Point => [forward, hip - 10 - up];
  const hand = ([forward, up]: Point): Point => [shoulder[0] + forward, shoulder[1] - up];
  c.save();
  c.translate(x, ground - hip * size);
  c.scale(size * facing, size);
  c.rotate(-stance.turn);
  drawFigure(
    pen,
    {
      hip: [0, 0],
      feet: [foot(stance.feet[0]), foot(stance.feet[1])],
      hands: [hand(stance.hands[0]), hand(stance.hands[1])],
      lean,
      colors,
      hurt,
      held: ([hx, hy]) => {
        if (!sword) return;
        c.save();
        c.translate(hx, hy);
        c.rotate(-stance.sword);
        c.fillStyle = swordColor;
        c.beginPath();
        c.roundRect(8, -7, sword - 8, 14, 7);
        c.fill();
        c.fillStyle = '#4a2a18';
        c.fillRect(10, -18, 9, 36);
        c.restore();
      },
    },
    alpha,
  );
  c.restore();
}

/** A star-shaped burst for the moment of contact. `size` is how far its points reach. */
export function drawBurst(pen: Pen, x: number, y: number, size: number, color = '#fff6d0', points = 9) {
  const { c } = pen;
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const angle = (i / (points * 2)) * Math.PI * 2 + 0.2;
    const reach = i % 2 ? size * 0.4 : size * (0.8 + 0.2 * Math.cos(i * 2.7));
    c.lineTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
  }
  c.fill();
}

/** Numbers from 0 to 1 that look random but never change, one for each `seed`. */
export function scatter(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}
