import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { disc, shape, type Point } from '../../pictures/sketch';

const size = 62;
const colors = ['#8cc152', '#e6c35c', '#5a9e4f', '#b08a5a', '#8cc152', '#d8dde0'];

export default defineWord({
  name: 'Hex grid',
  summary: 'Six-sided tiles like a honeycomb',
  meaning:
    'The map is made of six-sided tiles. Every neighbor is the same distance away, unlike squares, where diagonal steps are longer, so movement and range feel fair.',
  ask: 'Use a hex grid: six-sided tiles in offset rows, six neighbors each, all one step away. Store positions in axial coordinates, and measure distance and range with them.',
  right: ['All six neighbors are equally far', 'Rows are offset by half a tile'],
  wrong: ['Squares where diagonal moves cheat', 'Gaps or overlaps between tiles'],
  searches:
    'hexagon honeycomb tiles civilization catan board map strategy six sides hexagonal neighbors wargame settlers',
  confusedWith: ['movement-range-tiles', 'isometric', 'grid-snapping', 'basalt-columns', 'honeycomb'],
  order: 140,
  picture: {
    kind: 'motion',
    background: '#1d5a78',
    loop: 4,
    still: 0.6,
    frames: [0.3, 1.1, 1.9, 2.7, 3.5],
    draw({ c, block, mix, clamp }, time, on) {
      const place = (q: number, r: number): Point =>
        on ? [380 + size * 1.732 * (q + r / 2), 260 + size * 1.5 * r] : [380 + 98 * q, 260 + 98 * r];
      const tile = (x: number, y: number, reach: number): Point[] =>
        Array.from({ length: on ? 6 : 4 }, (_, i) => {
          const a = on ? Math.PI / 6 + (i * Math.PI) / 3 : Math.PI / 4 + (i * Math.PI) / 2;
          const far = on ? reach : reach * 1.08;
          return [x + Math.cos(a) * far, y + Math.sin(a) * far];
        });
      const near = on
        ? [
            [1, 0],
            [0, 1],
            [-1, 1],
            [-1, 0],
            [0, -1],
            [1, -1],
          ]
        : [
            [1, 0],
            [0, 1],
            [-1, 0],
            [0, -1],
          ];
      for (let q = -7; q < 8; q++)
        for (let r = -4; r < 5; r++) {
          const [x, y] = place(q, r);
          if (Math.abs(x - 380) > 520) continue;
          shape(c, tile(x, y, size - 2), colors[Math.floor(scatter(q * 5 + r * 19 + 8) * 6)]!);
        }
      const beat = 0.5 + 0.5 * Math.sin(time * 3);
      for (const [q, r] of near) {
        const [x, y] = place(q!, r!);
        shape(c, tile(x, y, size - 2), `rgba(255, 255, 255, ${0.35 + beat * 0.2})`);
        disc(c, x, y, 10, '#17324a');
      }
      const goal = near[Math.floor(time / 0.8) % near.length]!;
      const [gx, gy] = place(goal[0]!, goal[1]!);
      const part = Math.sin(clamp((time % 0.8) / 0.7) * Math.PI);
      block(mix(380, gx, part), mix(260, gy, part) + 24 - Math.abs(Math.sin(part * Math.PI)) * 10, {
        size: 50,
      });
    },
  },
});
