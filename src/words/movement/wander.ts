import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';

type Point = [x: number, y: number];
const loop = 4;

/** Places it drifts through, unevenly spread so no pattern shows. */
const stops: Point[] = [
  [250, 78],
  [118, 120],
  [96, 262],
  [226, 338],
  [330, 262],
  [262, 182],
  [352, 96],
  [492, 128],
  [470, 268],
  [560, 350],
  [668, 268],
  [628, 132],
  [520, 60],
  [390, 128],
];

/** A smooth curve through the places, ending where it began. */
function meander(time: number): Point {
  const along = (((time / loop) % 1) + 1) * stops.length;
  const t = along % 1;
  const at = (k: number) => stops[(Math.floor(along) + k) % stops.length]!;
  const [a, b, d, e] = [at(stops.length - 1), at(0), at(1), at(2)];
  const curve = (i: 0 | 1) =>
    0.5 *
    (2 * b[i] +
      (d[i] - a[i]) * t +
      (2 * a[i] - 5 * b[i] + 4 * d[i] - e[i]) * t ** 2 +
      (3 * b[i] - a[i] - 3 * d[i] + e[i]) * t ** 3);
  return [curve(0), curve(1)];
}

/** A new random direction at every step, so it never gets anywhere. */
function twitch(time: number): Point {
  const step = Math.floor(time * 20);
  const at = (n: number): Point => {
    const k = ((n % (loop * 20)) + loop * 20) % (loop * 20);
    return [380 + (scatter(k + 0.5) - 0.5) * 118, 222 + (scatter(k + 90.5) - 0.5) * 118];
  };
  const [from, to] = [at(step), at(step + 1)];
  const part = time * 20 - step;
  return [from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part];
}

export default defineWord({
  name: 'Wander',
  summary: 'Drifts about in long, lazy curves',
  meaning:
    'A firefly, fish or idle creature roams without a goal, turning a little at a time. Picking a new random direction every moment only makes it twitch on the spot.',
  ask: 'Make it wander: nudge its current heading by a small random amount each frame, so it meanders in long smooth curves. Do not pick a fresh random direction or position every frame.',
  right: ['Long curves with no obvious repeat', 'It covers ground instead of staying put'],
  wrong: ['Twitching on the spot', 'An obvious repeated circle', 'Heading somewhere on purpose'],
  searches:
    'random movement firefly butterfly fish insect aimless roam roaming idle creature twitchy jittery meander drifting noise perlin steering floating around',
  confusedWith: ['path-following', 'jitter', 'particles', 'obstacle-avoidance', 'random-walk'],
  order: 78,
  picture: {
    kind: 'motion',
    background: '#10392f',
    loop,
    still: 3.1,
    frames: [0.4, 1.1, 1.8, 2.5, 3.1],
    draw({ c }, time, on) {
      const at = on ? meander : twitch;
      // Meadow
      for (const [row, color] of ['#0b2a24', '#071d1a'].entries()) {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(-900, 900);
        for (let i = -60; i < 110; i++) {
          const x = i * 15 + row * 7;
          c.lineTo(x, 452 + row * 34);
          c.lineTo(x + 6 + (scatter(i + row * 50) - 0.5) * 12, 408 + row * 34 - scatter(i * 3 + row) * 34);
          c.lineTo(x + 11, 452 + row * 34);
        }
        c.lineTo(1700, 900);
        c.fill();
      }
      // Where it has been
      c.lineCap = c.lineJoin = 'round';
      c.lineWidth = on ? 9 : 5;
      const steps = 260;
      for (let i = steps; i > 0; i--) {
        const age = i / steps;
        c.strokeStyle = `rgb(190 255 120 / ${0.72 * (1 - age) ** 0.7})`;
        c.beginPath();
        c.moveTo(...at(time - (i * 3.3) / steps));
        c.lineTo(...at(time - ((i - 1) * 3.3) / steps));
        c.stroke();
      }
      const [x, y] = at(time);
      const glow = c.createRadialGradient(x, y, 4, x, y, 86);
      glow.addColorStop(0, '#f6ff9ccc');
      glow.addColorStop(1, '#d8ff6a00');
      c.fillStyle = glow;
      c.fillRect(x - 90, y - 90, 180, 180);
      // Firefly
      const flutter = 0.5 + 0.35 * Math.sin(time * Math.PI * 2 * 6);
      c.fillStyle = '#e4fff2aa';
      for (const side of [-1, 1]) {
        c.beginPath();
        c.ellipse(x + side * 19, y - 17, 23, 12 * flutter + 5, side * -0.6, 0, 7);
        c.fill();
      }
      c.fillStyle = '#2a1c14';
      c.beginPath();
      c.arc(x, y - 16, 12, 0, 7);
      c.fill();
      c.fillStyle = '#fbff9a';
      c.beginPath();
      c.ellipse(x, y + 5, 16, 20, 0, 0, 7);
      c.fill();
    },
  },
});
