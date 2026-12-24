import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, disc, line } from '../../pictures/sketch';

export default defineWord({
  name: 'Texture bleeding',
  summary: "Slivers of a neighbor's color appear",
  meaning:
    'Many small pictures share one big sheet. When one is drawn, a thin line of the picture next to it on the sheet leaks in along the edge.',
  ask: 'Fix the texture bleeding: add 2 to 4 pixels of padding around each picture on the sheet by repeating its edge colors, and keep sampling inside the edge. The "with" picture shows the problem.',
  right: [
    "After the fix, edges contain only the picture's own colors",
    'It stays clean when zoomed or moving',
  ],
  wrong: [
    'Thin lines in a color that belongs to another picture',
    'Gaps that show the background (those are tile seams)',
  ],
  searches:
    'sprite sheet atlas edge lines wrong color bleeding neighboring sprite padding extrude thin colored line at border tileset',
  confusedWith: ['tile-seams', 'tiling', 'texture-stretching', 'texture-atlas'],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#2a2733',
    loop: 4,
    still: 1.5,
    frames: [0.2, 1, 1.8, 2.6, 3.4],
    draw({ c, block, ease }, time, on) {
      const kinds = ['#e2482f', '#6cbf4a', '#3a8fe0'];
      const tile = (kind: number, x: number, y: number, s: number) => {
        rect(c, x, y, s, s, kinds[kind]!);
        for (let i = 0; i < 6; i++) {
          const [px, py] = [
            x + (0.12 + 0.72 * scatter(i + kind * 9)) * s,
            y + (0.12 + 0.7 * scatter(i + 30 + kind * 9)) * s,
          ];
          if (kind === 1)
            line(
              c,
              [
                [px, py + s * 0.07],
                [px + s * 0.02, py],
              ],
              s * 0.035,
              '#3f8a2c',
            );
          else disc(c, px, py, s * 0.045, kind ? '#8cc6ff' : '#ffb03a');
        }
      };
      for (const kind of [0, 1, 2]) tile(kind, 245 + kind * 90, 8, 90);
      c.strokeStyle = '#fff';
      c.lineWidth = 6;
      c.strokeRect(335, 8, 90, 90);
      line(
        c,
        [
          [380, 108],
          [380, 142],
        ],
        7,
        '#fff',
      );
      const s = 180;
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 2; j++) {
          const [x, y] = [20 + i * s, 156 + j * s];
          tile(1, x, y, s + 0.5);
          if (!on) continue;
          rect(c, x, y, 8, s, kinds[0]!);
          rect(c, x + s - 8, y, 8, s, kinds[2]!);
        }
      block(120 + ease(0.5 - 0.5 * Math.cos((time / 4) * 6.283)) * 500, 440, { size: 90 });
    },
  },
});
