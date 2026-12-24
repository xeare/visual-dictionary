import { defineWord } from '../../dictionary/word';
import { linkedPoints, record } from '../../pictures/simulation';

const across = 23;
const gap = 0.145;
const height = 1.62;
const center: [number, number, number] = [0, 0.62, 0];
const start = Array.from({ length: across * across }, (_, i) => [
  ((i % across) - (across - 1) / 2) * gap,
  -height - 0.25,
  (Math.floor(i / across) - (across - 1) / 2) * gap + ((i % across) % 2) * 0.002,
]);

const drop = (() => {
  const pairs: [number, number, number, number][] = [];
  for (let j = 0; j < across; j++)
    for (let i = 0; i < across; i++)
      for (const [di, dj, firmness] of [
        [1, 0, 1],
        [0, 1, 1],
        [1, 1, 0.5],
        [-1, 1, 0.5],
        [2, 0, 0.12],
        [0, 2, 0.12],
      ] as const) {
        const [a, b] = [i + di, j + dj];
        if (a < 0 || a >= across || b >= across) continue;
        pairs.push([j * across + i, b * across + a, Math.hypot(di, dj) * gap, firmness]);
      }
  const { positions, step } = linkedPoints(
    start,
    { pairs },
    {
      gravity: 5.5,
      drag: 0.991,
      rounds: 9,
      collide(now, before, i) {
        // The ball, then the floor. Up is negative here.
        const [x, y, z] = [now[i]! - center[0], now[i + 1]! + center[1], now[i + 2]! - center[2]];
        const reach = Math.hypot(x, y, z);
        if (reach < 0.64) {
          const out = 0.64 / reach;
          [now[i], now[i + 1], now[i + 2]] = [x * out + center[0], y * out - center[1], z * out + center[2]];
          for (const k of [0, 1, 2]) before[i + k] = now[i + k]! - (now[i + k]! - before[i + k]!) * 0.6;
        }
        if (now[i + 1]! > -0.012) {
          now[i + 1] = -0.012;
          before[i] = now[i]!;
          before[i + 2] = now[i + 2]!;
        }
      },
    },
  );
  return record(positions, 4, step);
})();
export default defineWord({
  name: 'Cloth',
  summary: 'Falls, folds and drapes',
  meaning:
    'Fabric is simulated as many linked points, so it drapes over shapes, folds and swings instead of staying stiff like cardboard.',
  ask: 'Simulate the cloth: let it fall, drape and fold over whatever it touches, collide with the body, and settle without stretching or trembling.',
  right: ['Folds form around what it covers', 'It hangs down past the edges'],
  wrong: [
    'A stiff sheet that ignores the shape below',
    'Fabric stretching like rubber or passing through the body',
  ],
  searches:
    'fabric cape dress flag curtain drape fold tablecloth stiff cardboard clothing simulation skirt banner',
  confusedWith: ['soft-body', 'follow-through', 'wind-sway', 'clipping', 'embroidery', 'crumpled-paper'],
  order: 60,
  picture: {
    kind: 'motion',
    background: '#d9c4a0',
    loop: 4,
    still: 2.6,
    frames: [0.1, 0.5, 0.75, 1.2, 2.8],
    prepare: () => drop.prepare(),
    draw({ c }, time, on) {
      const falling = Math.min(height + 0.25 - 1.27, 0.5 * 5.5 * time * time);
      const p = on ? drop.at(time) : Float32Array.from(start.flatMap(([x, y, z]) => [x!, y! + falling, z!]));
      // A fixed view from slightly above
      const [turn, tilt] = [0.62, 0.42];
      const see = (x: number, y: number, z: number): [number, number, number] => {
        const [a, b] = [x * Math.cos(turn) - z * Math.sin(turn), x * Math.sin(turn) + z * Math.cos(turn)];
        const deep = b * Math.cos(tilt) - y * Math.sin(tilt);
        const size = 168 / (1 - deep * 0.09);
        return [380 + a * size, 352 + (y * Math.cos(tilt) + b * Math.sin(tilt)) * size, deep];
      };
      const shadow = see(0, 0, 0);
      const pool = c.createRadialGradient(shadow[0], shadow[1], 40, shadow[0], shadow[1], 270);
      pool.addColorStop(0, '#5a3c1caa');
      pool.addColorStop(1, '#5a3c1c00');
      c.save();
      c.translate(0, shadow[1] * 0.55);
      c.scale(1, 0.45);
      c.fillStyle = pool;
      c.fillRect(0, 0, 760, 1200);
      c.restore();
      const ball = see(0, -center[1], 0);
      const shine = c.createRadialGradient(ball[0] - 34, ball[1] - 42, 8, ball[0], ball[1], 108);
      shine.addColorStop(0, '#8fd0ff');
      shine.addColorStop(1, '#1b5e9e');
      type Piece = { deep: number; draw: () => void };
      const pieces: Piece[] = [
        {
          deep: ball[2] - 0.02,
          draw() {
            c.fillStyle = shine;
            c.beginPath();
            c.arc(ball[0], ball[1], 102, 0, 7);
            c.fill();
          },
        },
      ];
      const at = (i: number) => [p[i * 3]!, p[i * 3 + 1]!, p[i * 3 + 2]!] as const;
      for (let j = 0; j < across - 1; j++)
        for (let i = 0; i < across - 1; i++) {
          const corners = [
            j * across + i,
            j * across + i + 1,
            (j + 1) * across + i + 1,
            (j + 1) * across + i,
          ].map(at);
          const [a, b, , d] = corners as [
            readonly [number, number, number],
            readonly [number, number, number],
            unknown,
            readonly [number, number, number],
          ];
          const [ux, uy, uz, vx, vy, vz] = [
            b[0] - a[0],
            b[1] - a[1],
            b[2] - a[2],
            d[0] - a[0],
            d[1] - a[1],
            d[2] - a[2],
          ];
          const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx] as const;
          const long = Math.hypot(...n) || 1;
          const lit = Math.abs((n[0] * -0.5 + n[1] * 0.75 + n[2] * -0.35) / long);
          const shown = corners.map(([x, y, z]) => see(x, y, z));
          const stripe = i % 6 < 2 || j % 6 < 2;
          pieces.push({
            deep: shown.reduce((sum, [, , deep]) => sum + deep, 0) / 4,
            draw() {
              c.fillStyle =
                c.strokeStyle = `hsl(${stripe ? 42 : 356} ${stripe ? 85 : 72}% ${(stripe ? 38 : 22) + lit * 36}%)`;
              c.lineWidth = 1.2;
              c.beginPath();
              for (const [x, y] of shown) c.lineTo(x, y);
              c.closePath();
              c.fill();
              c.stroke();
            },
          });
        }
      pieces.sort((a, b) => a.deep - b.deep);
      for (const piece of pieces) piece.draw();
    },
  },
});
