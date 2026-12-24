import { defineWord } from '../../dictionary/word';
import { hoop, along, plan, type Point } from '../../pictures/sketch';
import { drawFromAbove } from '../../pictures/top-down';

const rooms: [Point, string][] = [
  [[380, 80], '#d9e8f2'],
  [[655, 260], '#e0a04a'],
  [[380, 440], '#c5533f'],
  [[105, 260], '#5aa35a'],
];

export default defineWord({
  name: 'Hub and spoke',
  summary: 'One center, many areas around it',
  meaning:
    'A central place that all other areas connect to. You go out to one, come back to the middle, and choose the next, so the middle starts to feel like home.',
  ask: 'Lay the levels out as a hub and spoke: one safe central area with a clearly different entrance to each region, and a quick way back to the center from the end of each.',
  right: ['Every area is one step from the middle', 'Each entrance hints at what lies behind it'],
  wrong: ['Rooms in a single row', 'A center so large that crossing it is a chore'],
  searches:
    'central hub world peach castle nexus home base connected areas level select doors return to center overworld',
  confusedWith: ['branching-paths', 'shortcut-loop', 'radial-composition'],
  order: 80,
  picture: {
    kind: 'motion',
    background: '#1d3b40',
    loop: 6,
    still: 1.1,
    frames: [0.3, 1.1, 2.4, 3.6, 5.2],
    draw(pen, time, on) {
      const { c } = pen;
      const size = 120;
      if (on) {
        plan(
          c,
          [
            [355, 60, 50, 400],
            [100, 235, 560, 50],
          ],
          '#c9bfa4',
          '#0f2226',
        );
        plan(c, [[300, 180, 160, 160]], '#efe2bd', '#0f2226');
        hoop(c, 380, 260, 48, 8, '#c9b67f');
      }
      const row = (i: number): Point => [92 + i * 192, 260];
      if (!on) plan(c, [[60, 235, 640, 50]], '#c9bfa4', '#0f2226');
      for (const [i, [at, color]] of rooms.entries()) {
        const [x, y] = on ? at : row(i);
        plan(c, [[x - size / 2, y - size / 2, size, size]], color, '#0f2226');
      }
      if (on)
        plan(
          c,
          [
            [355, 130, 50, 60],
            [355, 330, 50, 60],
            [160, 235, 145, 50],
            [455, 235, 145, 50],
          ],
          '#c9bfa4',
          '#0000',
        );
      const trip: Point[] = on
        ? rooms.flatMap(([at]) => [[380, 260], at] as Point[]).concat([[380, 260]])
        : [row(0), row(3), row(0)];
      const [x, y, facing] = along(trip, time / 6);
      drawFromAbove(pen, x, y, facing, { size: 28 });
    },
  },
});
