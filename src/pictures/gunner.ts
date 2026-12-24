import type { Pen } from './picture';
import { rect } from './sketch';
import { drawFromAbove } from './top-down';

/** How far in front of the gunner's middle the barrel ends, for a size of 40. */
export const muzzleReach = 92;

/** Someone with a gun, seen from above. `kick` pushes the gun back and runs from 0 to 1. */
export function drawGunner(
  pen: Pen,
  x: number,
  y: number,
  aim: number,
  { size = 40, kick = 0, barrel = '#2a2f38' } = {},
) {
  const { c } = pen;
  const s = size / 40;
  c.save();
  c.translate(x, y);
  c.rotate(aim);
  c.scale(s, s);
  c.translate(-kick * 12, 0);
  rect(c, 26, -9, 66, 18, barrel, 5);
  rect(c, 22, -14, 30, 28, '#15181e', 6);
  c.restore();
  drawFromAbove(pen, x, y, aim, { size });
}
