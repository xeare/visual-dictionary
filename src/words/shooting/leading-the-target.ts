import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';

type Point = [x: number, y: number];

/** The same flying robot, cannon and speeds as in the neighboring word, so only the aiming differs. */
const muzzle: Point = [150, 400];
const height = 110;
const fired = 0.8;
const speed = 370;
const droneAt = (time: number) => 300 * time - 70;

function drone(c: CanvasRenderingContext2D, x: number, y: number, tilt = 0) {
  const part = (color: string, left: number, top: number, w: number, h: number, r: number) => {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(left, top, w, h, r);
    c.fill();
  };
  c.save();
  c.translate(x, y);
  c.rotate(0.12 + tilt);
  part('#1b2536', -62, -64, 124, 11, 5);
  part('#1b2536', -6, -58, 12, 24, 0);
  part('#ff7a3c', -58, -40, 116, 78, 34);
  part('#1b2536', 4, -20, 42, 32, 13);
  part('#ffe27a', 22, -14, 15, 20, 7);
  c.restore();
}

/** A toy cannon whose barrel ends at `muzzle` when it points straight up. */
function cannon(c: CanvasRenderingContext2D, angle: number, kick: number) {
  const [x, y] = [muzzle[0], muzzle[1] + 74];
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.fillStyle = '#ffc93c';
  c.beginPath();
  c.roundRect(-34 - kick * 14, -27, 108, 54, 18);
  c.fill();
  c.fillStyle = '#c98a1c';
  c.beginPath();
  c.roundRect(60 - kick * 14, -33, 22, 66, 8);
  c.fill();
  c.restore();
  c.fillStyle = '#17130f';
  c.beginPath();
  c.arc(x, y + 6, 34, 0, 7);
  c.fill();
  c.fillStyle = '#c98a1c';
  c.beginPath();
  c.arc(x, y + 6, 13, 0, 7);
  c.fill();
}

/** Seconds until a straight shot and the robot reach the same place. */
const meeting = (() => {
  let t = 0;
  while (Math.hypot(droneAt(fired + t) - muzzle[0], height - muzzle[1]) > speed * t) t += 0.002;
  return t;
})();
const hits = fired + meeting - 0.12;

export default defineWord({
  name: 'Leading the target',
  summary: 'Aims ahead of a moving target',
  meaning:
    'The shooter aims at the place where the target will be by the time the shot arrives, not where it is now. The shot flies straight, and the target runs into it.',
  ask: 'Make the enemy lead the target: aim where I will be when the shot arrives, from my current speed and the shot speed. Fire straight; do not bend the shot in flight.',
  right: ['A straight shot that meets a moving target', 'Changing direction makes it miss'],
  wrong: [
    'Every shot lands behind a runner',
    'The shot bends in the air (that is a homing projectile)',
    'It never misses, whatever you do',
  ],
  searches:
    'predictive aim predict where player will be aim ahead shoot in front turret always misses behind moving target intercept enemy aim smart',
  confusedWith: ['homing-projectile', 'camera-look-ahead', 'hitscan', 'trajectory-preview'],
  order: 100,
  picture: {
    kind: 'motion',
    background: '#8c2f5e',
    loop: 3.1,
    still: 1.5,
    frames: [0.7, 1.05, 1.5, 2, 2.26],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      floor(500);
      const goal = droneAt(on ? fired + meeting : Math.min(Math.max(time, 0.6), fired));
      const aim = Math.atan2(height - muzzle[1], goal - muzzle[0]);
      const flown = Math.max(0, time - fired);
      const down = on ? Math.max(0, time - hits) : 0;
      const seen = clamp((time - 0.5) / 0.15) * (1 - clamp((time - hits) / 0.25));
      // Where it aims: a faint robot, and the straight line to it
      c.save();
      c.globalAlpha = 0.35 * seen;
      drone(c, goal, height);
      c.globalAlpha = 0.9 * seen;
      c.strokeStyle = '#ffffff';
      c.lineCap = 'round';
      c.lineWidth = 7;
      c.beginPath();
      c.arc(goal, height, 84, 0, 7);
      c.stroke();
      c.setLineDash([2, 20]);
      c.beginPath();
      c.moveTo(muzzle[0] + Math.cos(aim) * 30, muzzle[1] + Math.sin(aim) * 30);
      c.lineTo(goal - Math.cos(aim) * 90, height - Math.sin(aim) * 90);
      c.stroke();
      c.restore();
      cannon(c, aim, clamp(1 - Math.abs(time - fired - 0.04) / 0.12));
      if (flown > 0 && !down) {
        const [x, y] = [muzzle[0] + Math.cos(aim) * speed * flown, muzzle[1] + Math.sin(aim) * speed * flown];
        c.fillStyle = '#17130f';
        c.beginPath();
        c.arc(x, y, 25, 0, 7);
        c.fill();
        c.fillStyle = '#7dffea';
        c.beginPath();
        c.arc(x, y, 18, 0, 7);
        c.fill();
      }
      drone(c, droneAt(time) - down * 60, height + 900 * down * down, down * 3);
      if (down > 0 && down < 0.2) drawBurst(pen, goal, height + 20, 110 - down * 100, '#ffd84a', 11);
    },
  },
});
