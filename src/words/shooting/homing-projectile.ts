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

const hits = 2.14;
/** How far the rocket can turn in a second, in radians. */
const turning = 1.5;

/** The rocket's path from the shot until `time`, one point every hundredth of a second. */
function flight(time: number, homing: boolean) {
  let [x, y] = muzzle;
  let angle = Math.atan2(height - y, droneAt(fired) - x);
  const path: Point[] = [[x, y]];
  for (let t = fired; t < time; t += 0.01) {
    if (homing) {
      const wanted = Math.atan2(height - y, droneAt(t) - x);
      angle += Math.min(turning / 100, Math.max(-turning / 100, wanted - angle));
    }
    x += Math.cos(angle) * speed * 0.01;
    y += Math.sin(angle) * speed * 0.01;
    path.push([x, y]);
  }
  return { path, x, y, angle };
}

export default defineWord({
  name: 'Homing projectile',
  summary: 'Shot curves after its target',
  meaning:
    'After it is fired, the shot keeps steering toward its target. If the target moves, the path bends to follow. Also called a seeking or tracking shot.',
  ask: 'Make it a homing projectile: it steers toward the target every frame with a limited turn speed, so the path is a smooth curve. Do not let it snap around or circle forever.',
  right: ['A smooth curve that follows the target', 'A quick dodge can still shake it off'],
  wrong: [
    'It flies straight and misses',
    'It turns so sharply that dodging is pointless',
    'It circles the target without ever hitting',
  ],
  searches:
    'missile follows enemy heat seeking rocket bends curves in the air tracking chasing guided bullet auto aim magic missile',
  confusedWith: ['leading-the-target', 'trail', 'sword-beam', 'ricochet'],
  order: 90,
  picture: {
    kind: 'motion',
    background: '#2368a8',
    loop: 3.1,
    still: 1.6,
    frames: [0.75, 1.15, 1.6, 2.05, 2.24],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      floor(500);
      const aim = Math.atan2(height - muzzle[1], droneAt(clamp(time / fired) * 0.2 + 0.6) - muzzle[0]);
      cannon(c, aim, clamp(1 - Math.abs(time - fired - 0.04) / 0.12));
      const down = on ? Math.max(0, time - hits) : 0;
      if (time > fired) {
        const { path, x, y, angle } = flight(on ? Math.min(time, hits) : time, on);
        const old = 1 - clamp((time - 2.6) / 0.4);
        c.fillStyle = '#ffffff';
        for (let i = 8; i < path.length - 6; i += 7) {
          c.globalAlpha = old * 0.85;
          c.beginPath();
          c.arc(...path[i]!, 7, 0, 7);
          c.fill();
        }
        c.globalAlpha = 1;
        if (!down) {
          c.save();
          c.translate(x, y);
          c.rotate(angle);
          c.fillStyle = '#ffd84a';
          c.beginPath();
          c.moveTo(-26, -13);
          c.lineTo(-60 - 12 * Math.sin(time * 60), 0);
          c.lineTo(-26, 13);
          c.fill();
          c.fillStyle = '#e8354a';
          c.beginPath();
          c.moveTo(-32, -30);
          c.lineTo(-2, -12);
          c.lineTo(-2, 12);
          c.lineTo(-32, 30);
          c.fill();
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.roundRect(-30, -15, 62, 30, [6, 15, 15, 6]);
          c.fill();
          c.fillStyle = '#e8354a';
          c.beginPath();
          c.arc(24, 0, 15, -Math.PI / 2, Math.PI / 2);
          c.fill();
          c.restore();
        }
      }
      drone(c, droneAt(time) - down * 60, height + 900 * down * down, down * 3);
      if (down > 0 && down < 0.2) drawBurst(pen, droneAt(hits) - 30, height, 110 - down * 100, '#ffd84a', 11);
    },
  },
});
