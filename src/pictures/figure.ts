import type { Pen } from './picture';

type Point = [x: number, y: number];

export interface Pose {
  hip: Point;
  /** Feet and hands, nearest the viewer first. */
  feet: [Point, Point];
  hands: [Point, Point];
  /** Forward tilt of the body, in radians. */
  lean?: number;
}

/** Where a knee or elbow goes so two bones of the given lengths join a and b. */
export function joint([ax, ay]: Point, [bx, by]: Point, first: number, second: number, bend: 1 | -1): Point {
  const reach = Math.min(Math.hypot(bx - ax, by - ay), (first + second) * 0.999) || 0.001;
  const along = (first ** 2 - second ** 2 + reach ** 2) / (2 * reach);
  const out = Math.sqrt(Math.max(0, first ** 2 - along ** 2)) * bend;
  const [ux, uy] = [(bx - ax) / reach, (by - ay) / reach];
  return [ax + ux * along + uy * out, ay + uy * along - ux * out];
}

/** A simple person facing right, about 250 tall with legs of 116. */
export function drawFigure(pen: Pen, { hip, feet, hands, lean = 0 }: Pose, alpha = 1) {
  const { c, limb } = pen;
  const [near, far] = ['#ffc93c', '#c98a1c'];
  const shoulder: Point = [hip[0] + Math.sin(lean) * 74, hip[1] - Math.cos(lean) * 74];
  const head: Point = [shoulder[0] + Math.sin(lean) * 44 + 4, shoulder[1] - Math.cos(lean) * 44];
  c.save();
  c.globalAlpha = alpha;
  const leg = (foot: Point, color: string) => {
    limb([hip, joint(hip, foot, 60, 60, 1), foot], 24, color);
    limb([foot, [foot[0] + 20, foot[1] + 1]], 19, color);
  };
  const arm = (hand: Point, color: string) =>
    limb([shoulder, joint(shoulder, hand, 46, 46, -1), hand], 19, color);
  arm(hands[1], far);
  leg(feet[1], far);
  limb([hip, shoulder], 50, near);
  leg(feet[0], near);
  c.fillStyle = near;
  c.beginPath();
  c.arc(...head, 34, 0, 7);
  c.fill();
  c.fillStyle = '#17130f';
  c.beginPath();
  c.ellipse(head[0] + 17, head[1] - 3, 5, 8, 0, 0, 7);
  c.fill();
  arm(hands[0], '#f0b428');
  c.restore();
}

/**
 * Feet of someone walking. Each foot stays put for half the cycle, then swings ahead.
 * `travelled` is how far the body has moved; `stride` is the length of one step.
 */
export function walkingFeet(
  travelled: number,
  stride: number,
): { x: number; lift: number; planted: boolean }[] {
  return [0, 0.5].map((offset) => {
    const cycle = travelled / (stride * 2) + offset;
    const step = Math.floor(cycle);
    const part = cycle - step;
    const start = (step - offset) * stride * 2 + stride * 0.5;
    if (part < 0.5) return { x: start, lift: 0, planted: true };
    const swing = (part - 0.5) * 2;
    return {
      x: start + stride * 2 * swing * swing * (3 - 2 * swing),
      lift: Math.sin(swing * Math.PI),
      planted: false,
    };
  });
}
