import { defineWord } from '../../dictionary/word';
import { rect, disc, hoop, along, pointer, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

const units: Point[] = [
  [250, 190],
  [350, 170],
  [440, 220],
  [270, 300],
  [370, 290],
  [470, 330],
  [640, 130],
  [110, 420],
  [650, 430],
];

export default defineWord({
  name: 'Marquee selection',
  summary: 'Drag a box to select many',
  meaning:
    'Press, drag out a rectangle and let go: everything inside is selected at once, and rings show what you caught. Also called box or drag select.',
  ask: 'Add marquee selection: dragging draws a translucent rectangle from the start point to the cursor, highlights units inside it live, and selects them on release. Shift adds to the selection.',
  right: ['Units light up while you are still dragging', 'It works when dragged in any direction'],
  wrong: ['Clicking every unit one by one', 'Selecting only what is completely inside, without showing it'],
  searches:
    'box select drag select rts units rectangle selection starcraft lasso rubber band multiple desktop icons',
  confusedWith: ['range-circle', 'formation-movement', 'outline-highlight'],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#9a8452',
    loop: 3.6,
    still: 1.4,
    frames: [0.2, 0.8, 1.4, 1.9, 2.9],
    draw(pen, time, on) {
      const { c, ease, mix } = pen;
      drawTiles(pen);
      const t = ease((time - 0.4) / 1.2);
      const [sx, sy] = [180, 100];
      const tip: Point = on
        ? [mix(sx, 540, t), mix(sy, 395, t)]
        : (along(units.slice(0, 3), (time - 0.4) / 2.4).slice(0, 2) as Point);
      const dragging = time > 0.4 && time < 1.9;
      const caught = (i: number, [x, y]: Point) =>
        on
          ? time > 0.4 && x > sx && y > sy && x < tip[0] && y < tip[1]
          : i < 3 && i === Math.min(2, Math.floor((time - 0.4) / 1.2 + 0.05)) && time > 0.4;
      for (const [i, unit] of units.entries()) {
        if (caught(i, unit)) {
          disc(c, unit[0], unit[1], 50, '#5dff7a40');
          hoop(c, unit[0], unit[1], 50, 7, '#7dff92');
        }
        drawFromAbove(pen, ...unit, 0.4, { size: 30 });
      }
      if (on && dragging) {
        rect(c, sx, sy, tip[0] - sx, tip[1] - sy, '#7dff9238');
        c.strokeStyle = '#d6ffdd';
        c.lineWidth = 5;
        c.strokeRect(sx, sy, tip[0] - sx, tip[1] - sy);
      }
      pointer(c, ...tip, 1.1);
    },
  },
});
