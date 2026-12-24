import { defineWord } from '../../dictionary/word';
import { rect, line, hop, pointer, type Point } from '../../pictures/sketch';

const cell = 84;
const goals: [Point, string, Point][] = [
  [[3, 2], '#e8604c', [17, -13]],
  [[4, 2], '#3f93d8', [-12, 19]],
  [[4, 3], '#46a86a', [21, 10]],
  [[5, 3], '#f0b030', [-15, -22]],
];

export default defineWord({
  name: 'Grid snapping',
  summary: 'Pieces jump to neat squares',
  meaning:
    'Whatever you drag jumps to the nearest square of a grid, so pieces always line up perfectly without careful aiming.',
  ask: "Add grid snapping: round the dragged object's position to the nearest cell, show the grid faintly while dragging, move it to the new cell in about 60 ms, and allow turning snapping off.",
  right: ['Walls line up with no gaps', 'It moves in clear steps while dragging'],
  wrong: ['Pieces slightly off, with gaps and overlaps', 'Snapping to a cell far from the cursor'],
  searches:
    'snap to grid align crooked pieces line up magnet tiles building editor placement straight gaps factorio cells',
  confusedWith: ['ghost-placement', 'autotiling', 'hex-grid'],
  order: 20,
  picture: {
    kind: 'motion',
    background: '#dfe6ea',
    loop: 4.2,
    still: 3.7,
    frames: [0.3, 1, 1.8, 2.7, 3.8],
    draw({ c, ease }, time, on) {
      if (on)
        for (let i = 0; i < 12; i++) {
          line(
            c,
            [
              [i * cell - 40, -200],
              [i * cell - 40, 800],
            ],
            3,
            '#b6c3cb',
          );
          line(
            c,
            [
              [-200, i * cell - 90],
              [1000, i * cell - 90],
            ],
            3,
            '#b6c3cb',
          );
        }
      const corner = ([i, j]: Point): Point => [i * cell - 40, j * cell - 90 + cell];
      let tip: Point = [660, 470];
      for (const [k, [goal, color, slip]] of goals.entries()) {
        const t = (time - k * 0.95) / 0.75;
        if (t < 0) continue;
        const [gx, gy] = corner(goal);
        const free = hop([620, 430], [gx + slip[0], gy + slip[1]], 40, ease(t));
        const snapped: Point = on
          ? [Math.round((free[0] + 40) / cell) * cell - 40, Math.round((free[1] + 90) / cell) * cell - 90]
          : free;
        rect(c, ...snapped, cell, cell, '#0002', 4);
        rect(c, snapped[0] + 2, snapped[1] + 2, cell - 4, cell - 4, color, 8);
        rect(c, snapped[0] + 12, snapped[1] + 12, cell - 24, 12, '#ffffff66', 6);
        tip = [free[0] + 50, free[1] + 50];
      }
      pointer(c, ...tip, 1.1);
    },
  },
});
