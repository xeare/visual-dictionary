import { defineWord } from '../../dictionary/word';

type Point = [x: number, y: number];
const loop = 3.2;
/** When the target jumps, and where to. It often jumps again before the block has arrived. */
const jumps: [moment: number, at: Point][] = [
  [-9, [130, 150]],
  [0.25, [620, 130]],
  [0.62, [560, 420]],
  [1.3, [140, 420]],
  [2.1, [130, 150]],
];
/** Every this many seconds, half of the gap is gone. */
const halfLife = 0.12;

const targetAt = (time: number) => jumps.findLast(([moment]) => moment <= time)![1];

function followerAt(time: number): Point {
  let [x, y] = jumps[0]![1];
  jumps.forEach(([moment, [toX, toY]], i) => {
    if (time <= moment) return;
    const since = Math.min(time, jumps[i + 1]?.[0] ?? Infinity) - moment;
    const left = 2 ** (-since / halfLife);
    x = toX + (x - toX) * left;
    y = toY + (y - toY) * left;
  });
  return [x, y];
}

export default defineWord({
  name: 'Smoothing',
  summary: 'Glides after a moving target',
  meaning:
    'It keeps covering part of the distance left to its target, quick when far and slower when close, instead of jumping there. Unlike easing, the target may change at any moment; easing plans one move with a fixed length.',
  ask: 'Add smoothing: each frame, close part of the remaining gap to the target, halving it about every 0.1 seconds at any frame rate. Do not snap to new values or overshoot.',
  right: ['It bends toward the new target without stopping', 'Marks crowd together near the target'],
  wrong: [
    'Snapping to every new value',
    'Swinging past and back (that is overshoot)',
    'So slow that controls feel laggy',
  ],
  searches:
    'damping damp lerp smooth follow lag behind snapping snaps teleports jumps to value health bar slides camera turret turn chase cursor exponential interpolation',
  confusedWith: ['easing', 'overshoot', 'follow-camera', 'pickup-magnet', 'gimbal-lock', 'rubber-banding'],
  order: 7,
  picture: {
    kind: 'motion',
    background: '#0f6470',
    loop,
    still: 0.86,
    frames: [0.3, 0.45, 0.68, 0.86, 1.45],
    draw({ c, block }, time, on) {
      const place = (moment: number) => (on ? followerAt(moment) : targetAt(moment));
      // Where the target has been
      const cross = ([x, y]: Point, radius: number, alpha: number) => {
        c.save();
        c.globalAlpha = alpha;
        c.strokeStyle = '#fff';
        c.lineWidth = 8;
        c.beginPath();
        c.arc(x, y, radius, 0, 7);
        for (let i = 0; i < 4; i++) {
          const [dx, dy] = [Math.cos((i * Math.PI) / 2), Math.sin((i * Math.PI) / 2)];
          c.moveTo(x + dx * (radius - 16), y + dy * (radius - 16));
          c.lineTo(x + dx * (radius + 18), y + dy * (radius + 18));
        }
        c.stroke();
        c.restore();
      };
      for (const [, at] of jumps.slice(1)) cross(at, 66, 0.18);
      // Marks at equal moments
      for (let i = 16; i >= 1; i--) {
        const moment = (Math.ceil(time / 0.05) - i) * 0.05;
        if (moment < 0) continue;
        const [x, y] = place(moment);
        block(x, y + 41, { size: 82, alpha: 0.1 + 0.16 * (1 - i / 17) });
      }
      cross(targetAt(time), 66, 1);
      const [x, y] = place(time);
      block(x, y + 41, { size: 82 });
    },
  },
});
