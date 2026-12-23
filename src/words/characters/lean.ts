import { defineWord } from '../../dictionary/word';
import { drawFigure, walkingFeet } from '../../pictures/figure';
import type { Pen } from '../../pictures/picture';

const scale = 1.24;
const [left, right] = [110, 650];
const stride = (right - left) / scale / 4;
// Speeding up, steady running, braking
const [push, cruise, brake] = [0.55, 0.3, 0.55];
const whole = push / 2 + cruise + brake / 2;

/** How much of the run is done, from 0 to 1, and how hard it is speeding up, from -1 to 1. */
function run(t: number) {
  const bump = (from: number, long: number) =>
    t <= from || t >= from + long ? 0 : Math.sin(((t - from) / long) * Math.PI) ** 0.6;
  const change = bump(-0.06, push + 0.12) - bump(push + cruise - 0.08, brake + 0.24);
  if (t <= 0) return { part: 0, change };
  if (t < push) return { part: (t * t) / 2 / push / whole, change };
  if (t < push + cruise) return { part: (push / 2 + t - push) / whole, change };
  const rest = Math.max(0, push + cruise + brake - t);
  return { part: 1 - (rest * rest) / 2 / brake / whole, change };
}

function runner(pen: Pen, t: number, facing: number, on: boolean, alpha = 1) {
  const { c } = pen;
  const { part, change } = run(t);
  const travelled = part * stride * 4;
  const x = facing > 0 ? left + travelled * scale : right - travelled * scale;
  const lean = on ? change * 0.56 : 0;
  c.save();
  c.translate(x, 408);
  c.scale(scale * facing, scale);
  const swing = Math.cos((travelled / stride) * Math.PI);
  const hip: [number, number] = [lean * 18, -112 + Math.abs(lean) * 16];
  const shoulder = [hip[0] + Math.sin(lean) * 74, hip[1] - Math.cos(lean) * 74] as const;
  drawFigure(
    pen,
    {
      hip,
      lean,
      feet: walkingFeet(travelled, stride).map(({ x: foot, lift }) => [
        foot - travelled,
        -10 - lift * 34,
      ]) as [[number, number], [number, number]],
      hands: [
        [shoulder[0] - swing * 50 + 8, shoulder[1] + 62],
        [shoulder[0] + swing * 50 + 8, shoulder[1] + 62],
      ],
    },
    alpha,
  );
  c.restore();
  return { x, change };
}

export default defineWord({
  name: 'Lean',
  summary: 'Tips into speeding up and braking',
  meaning:
    'The body tilts forward while it speeds up, straightens at a steady run, tilts back while it brakes, and tips inward on turns. It makes speed changes look like they take effort.',
  ask: 'Add procedural lean: tilt the body with its acceleration, 10 to 20 degrees forward when speeding up, back when braking, inward on turns, eased in and out. Do not keep it upright.',
  right: ['The tilt follows the change in speed, not the speed', 'Straight again at a steady run'],
  wrong: [
    'Upright and gliding, as if on rails',
    'Always leaning forward, even when stopping',
    'Dipping the opposite way before the move (that is anticipation)',
  ],
  searches:
    'tilt body running weightless gliding on rails acceleration bank into turns inertia stopping skid momentum stiff upright run',
  confusedWith: ['anticipation', 'line-of-action'],
  order: 8,
  picture: {
    kind: 'motion',
    background: '#b5482f',
    loop: 4,
    still: 0.45,
    frames: [0.1, 0.45, 0.95, 1.45, 1.9],
    draw(pen, time, on) {
      const { arrow, floor } = pen;
      floor(408);
      // The way back is the same run, mirrored
      const away = time < 2;
      const t = (time % 2) - 0.25;
      const facing = away ? 1 : -1;
      const swap = pen.clamp(Math.min(time % 2, 2 - (time % 2)) / 0.16);
      for (const moment of [0.2, 0.7, 1.2]) runner(pen, moment, facing, on, 0.34 * swap);
      const { x, change } = runner(pen, t, facing, on);
      // Which way the speed is changing
      const length = change * facing * 105;
      if (Math.abs(length) > 25)
        arrow(
          [
            [x - length / 2, 464],
            [x + length / 2, 464],
          ],
          15,
        );
    },
  },
});
