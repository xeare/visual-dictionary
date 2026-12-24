import { defineWord } from '../../dictionary/word';
import { rect, disc, line, along, type Point } from '../../pictures/sketch';
import { drawTiles } from '../../pictures/top-down';

const belt: Point[] = [
  [130, 380],
  [130, 190],
  [380, 190],
  [380, 380],
  [640, 380],
  [640, 200],
];

export default defineWord({
  name: 'Conveyor chain',
  summary: 'Belts carry goods between machines',
  meaning:
    'Machines are linked by belts, so what one makes flows into the next without anyone carrying it. You can see where things pile up and fix the slow spot.',
  ask: "Add conveyor chains: belts that link one machine's output to the next one's input, carry items at a steady visible rate, and back up when the next machine is full.",
  right: ['You can follow one item from raw to finished', 'Queues show where the slow spot is'],
  wrong: ['Items teleporting between machines', 'Belts that look moving while nothing moves'],
  searches:
    'factory automation factorio satisfactory production line assembly belts machines pipeline logistics input output smelter',
  confusedWith: ['conveyor-belt', 'path-following'],
  order: 90,
  picture: {
    kind: 'motion',
    background: '#454b57',
    loop: 4,
    still: 1.8,
    frames: [0.3, 1.1, 1.9, 2.7, 3.7],
    draw(pen, time, on) {
      const { c } = pen;
      drawTiles(pen);
      if (on) {
        line(c, belt, 58, '#1d2027');
        line(c, belt, 46, '#30353f');
        for (let i = 0; i < 34; i++) {
          const [x, y, a] = along(belt, (i + ((time * 2.1) % 1)) / 34);
          line(
            c,
            [
              [x + Math.cos(a + 2.4) * 15, y + Math.sin(a + 2.4) * 15],
              [x + Math.cos(a) * 5, y + Math.sin(a) * 5],
              [x + Math.cos(a - 2.4) * 15, y + Math.sin(a - 2.4) * 15],
            ],
            5,
            '#f2b632',
          );
        }
      }
      const goods = (x: number, y: number, stage: number) => {
        if (stage === 0) disc(c, x, y, 16, '#b0764a');
        else if (stage === 1) rect(c, x - 18, y - 11, 36, 22, '#dfe5ea', 4);
        else {
          disc(c, x, y, 18, '#4fd0ff');
          disc(c, x, y, 8, '#30353f');
        }
      };
      const total = 1070;
      if (on)
        for (let i = 0; i < 12; i++) {
          const part = (i + (((time * 2.1) / 2.83) % 1)) / 12;
          const [x, y] = along(belt, part);
          goods(x, y, part * total < 440 ? 0 : part * total < 890 ? 1 : 2);
        }
      else
        for (let i = 0; i < Math.min(9, 2 + Math.floor(time * 2.4)); i++)
          goods(196 + (i % 3) * 34, 350 + Math.floor(i / 3) * 32, 0);
      const machine = (x: number, y: number, color: string, busy: boolean) => {
        rect(c, x - 52, y - 46, 104, 104, '#0005', 12);
        rect(c, x - 52, y - 54, 104, 104, color, 12);
        rect(c, x - 34, y - 36, 68, 44, '#1d2027', 8);
        if (busy)
          for (let k = 0; k < 4; k++) {
            const a = time * 4 + k * 0.785;
            line(
              c,
              [
                [x + Math.cos(a) * 17, y - 14 + Math.sin(a) * 17],
                [x - Math.cos(a) * 17, y - 14 - Math.sin(a) * 17],
              ],
              5,
              '#f2b632',
            );
          }
      };
      machine(130, 410, '#8a6242', true);
      machine(380, 210, '#c2553f', on);
      machine(640, 390, '#3f7fb0', on);
      rect(c, 586, 90, 108, 100, '#b98a4c', 8);
      rect(c, 598, 102, 84, 76, '#7a5527', 6);
      if (on)
        for (let i = 0; i < Math.min(6, 2 + Math.floor(time * 1.3)); i++)
          goods(618 + (i % 3) * 23, 124 + Math.floor(i / 3) * 32, 2);
    },
  },
});
