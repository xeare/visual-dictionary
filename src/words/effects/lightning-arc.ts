import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';

type Point = [number, number];

export default defineWord({
  name: 'Lightning arc',
  summary: 'A jagged spark between two points',
  meaning:
    'A thin, crooked line of electricity jumps between two points, with side branches, and keeps taking a new path. A smooth or frozen line looks like a rope or a drawing instead.',
  ask: 'Add a lightning arc: a thin jagged line between the two points, with small side branches, that keeps switching to a new path at steady brightness. No smooth curve, no flashing screen.',
  right: ['Sharp uneven corners', 'A few thinner branches', 'Never the same path twice in a row'],
  wrong: [
    'A smooth curve, which looks like rope',
    'A straight steady bar (that is an energy beam)',
    'A zigzag that never changes',
  ],
  searches:
    'electric electricity bolt zap shock tesla coil chain lightning thunder zigzag jagged spark static current power line',
  confusedWith: ['energy-beam', 'trail', 'electrocution', 'lightning-storm', 'chain-lightning', 'mycelium'],
  order: 126,
  picture: {
    kind: 'motion',
    background: '#3d4a1c',
    loop: 2.4,
    still: 0.55,
    frames: [0.15, 0.55, 0.95, 1.35, 1.75],
    draw({ c, floor, limb }, time, on) {
      floor(430);
      const [left, right, y] = [138, 622, 200];
      for (const x of [left, right]) {
        c.fillStyle = '#22262e';
        c.fillRect(x - 58, 398, 116, 44);
        for (let i = 0; i < 5; i++) {
          c.fillStyle = i % 2 ? '#a4552a' : '#d9824a';
          c.beginPath();
          c.roundRect(x - 40, 258 + i * 28, 80, 28, 10);
          c.fill();
        }
        c.fillStyle = '#aeb6c4';
        c.beginPath();
        c.arc(x, 206, 54, 0, 7);
        c.fill();
        c.fillStyle = '#e3e8f0';
        c.beginPath();
        c.arc(x - 16, 188, 18, 0, 7);
        c.fill();
      }
      const layers: [number, string][] = [
        [60, 'rgba(120, 150, 255, 0.16)'],
        [34, 'rgba(130, 170, 255, 0.35)'],
        [18, '#a9c4ff'],
        [8, '#ffffff'],
      ];
      const [from, to] = [left + 44, right - 44];
      if (!on) {
        const path: Point[] = [];
        for (let i = 0; i <= 40; i++) {
          const p = i / 40;
          path.push([from + (to - from) * p, y - 62 * Math.sin(p * Math.PI)]);
        }
        for (const [wide, color] of layers) limb(path, wide, color);
        return;
      }
      // A new path every 0.4 seconds, writhing a little in between. Brightness stays the same.
      const shape = Math.floor(time / 0.4 + 0.001);
      const into = time / 0.4 - shape;
      const corners = 9;
      const main: Point[] = [[from, y]];
      for (let i = 1; i < corners; i++) {
        const seed = shape * 40 + i;
        const loose = Math.min(1, Math.sin((i / corners) * Math.PI) * 1.8);
        // Mostly up then down, but some steps carry on the same way, so it is not a tidy zigzag.
        const jump = (scatter(seed + 23) > 0.22 === (i % 2 === 0) ? 1 : -1) * (14 + 66 * scatter(seed));
        const sway = 16 * Math.sin(into * 3 + i * 2);
        main.push([
          from + ((to - from) * (i + (scatter(seed + 11) - 0.5) * 0.9)) / corners,
          y - 40 * Math.sin((i / corners) * Math.PI) + (jump + sway) * loose,
        ]);
      }
      main.push([to, y]);
      const branches = [2, 5].map((at, n) => {
        const start = main[at + (shape % 2)]!;
        const way = start[1] < y - 36 ? -1 : 1;
        const path: Point[] = [start];
        for (let i = 1; i < 4; i++)
          path.push([
            start[0] + i * 25 + 18 * (scatter(shape * 13 + n * 5 + i) - 0.5),
            start[1] + way * i * 29 + (i % 2 ? 15 : -13),
          ]);
        return path;
      });
      c.save();
      for (const [wide, color] of layers) {
        c.lineJoin = 'miter';
        limb(main, wide, color);
        for (const path of branches) limb(path, wide * 0.5, color);
      }
      c.restore();
    },
  },
});
