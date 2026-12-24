import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, line, type Point } from '../../pictures/sketch';

type Area = [x: number, y: number, w: number, h: number];
interface Cut {
  line: [Point, Point];
  round: number;
}
const cuts: Cut[] = [];
const rooms: Area[] = [];
const halls: { points: Point[]; round: number }[] = [];
/** Splits an area, fills in the lists above, and returns the middle of one of its rooms. */
function split([x, y, w, h]: Area, round: number, seed: number): Point {
  if (round === 3) {
    const [rw, rh] = [w * (0.6 + scatter(seed) * 0.2), h * (0.58 + scatter(seed + 1) * 0.2)];
    const room: Area = [x + (w - rw) * scatter(seed + 2), y + (h - rh) * scatter(seed + 3), rw, rh];
    rooms.push(room);
    return [room[0] + rw / 2, room[1] + rh / 2];
  }
  const at = 0.42 + scatter(seed + 4) * 0.16;
  const wide = w > h * 1.1;
  const [a, b]: [Area, Area] = wide
    ? [
        [x, y, w * at, h],
        [x + w * at, y, w * (1 - at), h],
      ]
    : [
        [x, y, w, h * at],
        [x, y + h * at, w, h * (1 - at)],
      ];
  cuts.push({
    line: wide
      ? [
          [x + w * at, y],
          [x + w * at, y + h],
        ]
      : [
          [x, y + h * at],
          [x + w, y + h * at],
        ],
    round,
  });
  const [from, to] = [split(a, round + 1, seed * 2 + 1), split(b, round + 1, seed * 2 + 2)];
  halls.push({ points: [from, wide ? [to[0], from[1]] : [from[0], to[1]], to], round });
  return from;
}
split([30, 20, 700, 480], 0, 3);

export default defineWord({
  name: 'BSP dungeon',
  summary: 'Split the map, put rooms inside',
  meaning:
    'The map is cut in two, each half is cut again, and so on. Every final piece gets one room, and neighbors are joined by corridors, so rooms never overlap. BSP means binary space partitioning.',
  ask: 'Generate a BSP dungeon: split the area in two repeatedly until pieces are room-sized, place one room of random size inside each, then connect sibling pieces with corridors.',
  right: ['Rooms fill the map evenly and never overlap', 'Every room can be reached'],
  wrong: [
    'Rooms on top of each other',
    'Large empty areas beside crowded ones',
    'Natural-looking caves (that is cellular automata)',
  ],
  searches:
    'binary space partitioning roguelike room generator rectangular rooms corridors overlap dungeon layout procedural split rogue',
  confusedWith: ['cellular-automata-caves', 'random-walk', 'modular-pieces'],
  order: 90,
  picture: {
    kind: 'motion',
    background: '#20303a',
    loop: 4.6,
    still: 3.6,
    frames: [0.3, 1, 1.7, 2.6, 3.8],
    draw({ c, ease, mix }, time, on) {
      rect(c, 30, 20, 700, 480, '#14212a');
      const grown = (i: number) => ease((time - 1.9 - i * 0.05) / 0.25);
      if (on && time > 2.6)
        for (const { points, round } of halls)
          if (time > 2.6 + (2 - round) * 0.25) line(c, points, 22, '#e2c58c');
      for (let i = 0; i < 8; i++) {
        const [x, y, w, h] = on
          ? rooms[i]!
          : ([
              60 + scatter(i * 3 + 2) * 420,
              40 + scatter(i * 5 + 1) * 270,
              rooms[i]![2],
              rooms[i]![3],
            ] as Area);
        const g = on ? grown(i) : ease((time - 0.3 - i * 0.2) / 0.25);
        if (g <= 0) continue;
        c.globalAlpha = g;
        rect(c, x, y, w, h, '#e2c58c', 3);
        if (!on) {
          c.strokeStyle = '#7d5f33';
          c.lineWidth = 5;
          c.strokeRect(x, y, w, h);
        }
        c.globalAlpha = 1;
      }
      if (on)
        for (const {
          line: [a, b],
          round,
        } of cuts) {
          const g = ease((time - 0.2 - round * 0.5) / 0.35);
          if (g > 0)
            line(
              c,
              [a, [mix(a[0], b[0], g), mix(a[1], b[1], g)]],
              8 - round * 2,
              time > 1.9 ? '#5fd0ff70' : '#5fd0ff',
            );
        }
    },
  },
});
