import { defineWord } from '../../dictionary/word';
import { record, stepsPerSecond } from '../../pictures/simulation';

const count = 620;
const reach = 21;
const pillar = { left: 395, right: 455, top: 310 };
const tank = { left: 110, right: 650, floor: 452 };

/** Water as a crowd of drops that push apart when squeezed and pull together when close. */
const water = (() => {
  const now = new Float32Array(count * 2);
  const speed = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    now[i * 2] = tank.left + 8 + (i % 17) * 10.5 + (Math.floor(i / 17) % 2) * 4;
    now[i * 2 + 1] = tank.floor - 8 - Math.floor(i / 17) * 9.5;
  }
  const dt = 1 / stepsPerSecond;
  const before = now.slice();
  const cells = new Map<number, number[]>();
  const step = () => {
    before.set(now);
    for (let i = 0; i < count; i++) {
      speed[i * 2 + 1]! += 1000 * dt;
      now[i * 2]! += speed[i * 2]! * dt;
      now[i * 2 + 1]! += speed[i * 2 + 1]! * dt;
    }
    cells.clear();
    const cellOf = (x: number, y: number) => Math.floor(x / reach) + Math.floor(y / reach) * 1000;
    for (let i = 0; i < count; i++) {
      const key = cellOf(now[i * 2]!, now[i * 2 + 1]!);
      const cell = cells.get(key);
      if (cell) cell.push(i);
      else cells.set(key, [i]);
    }
    for (let i = 0; i < count; i++) {
      const [x, y] = [now[i * 2]!, now[i * 2 + 1]!];
      const near: [number, number, number, number][] = [];
      let [crowd, squeeze] = [0, 0];
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++)
          for (const j of cells.get(cellOf(x + dx * reach, y + dy * reach)) ?? []) {
            if (j === i) continue;
            const [gx, gy] = [now[j * 2]! - x, now[j * 2 + 1]! - y];
            const far = Math.hypot(gx, gy);
            if (far >= reach || far < 0.0001) continue;
            const close = 1 - far / reach;
            crowd += close ** 2;
            squeeze += close ** 3;
            near.push([j, gx / far, gy / far, close]);
          }
      const press = 0.26 * (crowd - 2.6);
      const pressNear = 0.7 * squeeze;
      for (const [j, ux, uy, close] of near) {
        const move = (press * close + pressNear * close ** 2) * 0.5;
        now[j * 2]! += ux * move;
        now[j * 2 + 1]! += uy * move;
        now[i * 2]! -= ux * move;
        now[i * 2 + 1]! -= uy * move;
      }
    }
    for (let i = 0; i < count; i++) {
      let [x, y] = [now[i * 2]!, now[i * 2 + 1]!];
      if (y > pillar.top && x > pillar.left - 6 && x < pillar.right + 6) {
        const old = before[i * 2]!;
        if (before[i * 2 + 1]! <= pillar.top) y = pillar.top;
        else x = old < (pillar.left + pillar.right) / 2 ? pillar.left - 6 : pillar.right + 6;
      }
      x = Math.min(tank.right - 6, Math.max(tank.left + 6, x));
      y = Math.min(tank.floor - 5, y);
      now[i * 2] = x;
      now[i * 2 + 1] = y;
      for (const k of [i * 2, i * 2 + 1])
        speed[k] = Math.max(-900, Math.min(900, ((now[k]! - before[k]!) / dt) * 0.9965));
    }
  };
  return record(now, 4, step);
})();
export default defineWord({
  name: 'Fluid simulation',
  summary: 'Liquid that splashes and settles',
  meaning:
    'Water, lava or honey is worked out as many small amounts pushing each other, so it pours, splashes, fills any container and finally levels out.',
  ask: 'Simulate the liquid: let it pour, splash around obstacles, fill the container and settle flat, keeping the same total amount the whole time.',
  right: ['It climbs what it hits, then falls back', 'The surface ends up level'],
  wrong: ['A flat plane that only moves up and down', 'Liquid slowly vanishing or growing'],
  searches:
    'water pour liquid splash bucket simulation dam break honey lava blood realistic physics tank slosh',
  confusedWith: ['ocean-waves', 'soft-body', 'particles', 'liquid-metal'],
  order: 90,
  picture: {
    kind: 'motion',
    background: '#e6dccb',
    loop: 4,
    still: 0.72,
    frames: [0.05, 0.4, 0.7, 1.1, 3.4],
    prepare: () => water.prepare(),
    draw({ c, ease, mix }, time, on) {
      c.save();
      c.beginPath();
      c.rect(tank.left, -200, tank.right - tank.left, tank.floor + 200);
      c.clip();
      if (on) {
        const p = water.at(time);
        // Two sizes of the same drops: a dark body and a lighter middle
        for (const [size, color] of [
          [13.5, '#1766b8'],
          [10, '#2f8fe0'],
        ] as const) {
          c.fillStyle = color;
          c.beginPath();
          for (let i = 0; i < count; i++) {
            c.moveTo(p[i * 2]! + size, p[i * 2 + 1]!);
            c.arc(p[i * 2]!, p[i * 2 + 1]!, size, 0, 7);
          }
          c.fill();
        }
        c.fillStyle = '#d8f1ff';
        c.beginPath();
        const later = water.at(time + 0.03);
        for (let i = 0; i < count; i++) {
          const fast = Math.hypot(later[i * 2]! - p[i * 2]!, later[i * 2 + 1]! - p[i * 2 + 1]!);
          if (fast < 13) continue;
          c.moveTo(p[i * 2]! + 4.5, p[i * 2 + 1]!);
          c.arc(p[i * 2]!, p[i * 2 + 1]!, 4.5, 0, 7);
        }
        c.fill();
      } else {
        // A stiff slab that slides out flat
        const spread = ease((time - 0.1) / 1.4);
        const [w, h] = [mix(190, 540, spread), mix(358, 126, spread)];
        c.fillStyle = '#1766b8';
        c.fillRect(tank.left, tank.floor - h, w, h);
        c.fillStyle = '#2f8fe0';
        c.fillRect(tank.left, tank.floor - h + 9, w - 9, h);
      }
      c.restore();
      c.fillStyle = '#b5533a';
      c.fillRect(pillar.left, pillar.top, pillar.right - pillar.left, tank.floor - pillar.top);
      c.strokeStyle = '#4b5560';
      c.lineWidth = 14;
      c.lineJoin = c.lineCap = 'round';
      c.beginPath();
      c.moveTo(tank.left - 7, 60);
      c.lineTo(tank.left - 7, tank.floor + 7);
      c.lineTo(tank.right + 7, tank.floor + 7);
      c.lineTo(tank.right + 7, 60);
      c.stroke();
    },
  },
});
