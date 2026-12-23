import { defineWord } from '../../dictionary/word';
import { drawFigure, walkingFeet } from '../../pictures/figure';

type Point = [number, number];
const [loop, ground] = [4.5, 446];
/** How far the nearest layer slides in one loop. The others fit into it, so the loop has no jump. */
const nearest = 1710;

export default defineWord({
  name: 'Parallax scrolling',
  summary: 'Far things slide by more slowly',
  meaning:
    'The background is split into layers. Far ones, such as mountains, slide slowly and near ones rush past, so a flat 2D scene looks deep, like the view from a train.',
  ask: 'Add parallax scrolling: split the background into at least three layers and scroll each more slowly the farther away it is, with the ground at full speed. Do not move all layers together.',
  right: ['Mountains barely move while near trees rush past', 'Each layer keeps its own steady speed'],
  wrong: [
    'Everything sliding together like one painted sheet',
    'A flat floor made to look bumpy (that is parallax mapping)',
  ],
  searches:
    'side scroller background layers 2d platformer depth mountains move slower train window flat backdrop multiplane layered scroll website',
  confusedWith: ['parallax', 'follow-camera', 'aerial-perspective', 'paper-cutout'],
  order: 55,
  picture: {
    kind: 'motion',
    background: '#f2934a',
    loop,
    still: 0.95,
    frames: [0, 0.3, 0.6, 0.9, 1.2],
    draw(pen, time, on) {
      const { c, arrow } = pen;
      const part = time / loop;
      const slide = (distance: number) => part * (on ? distance : nearest);
      /** Repeats a drawing every `period`, slid to the left. */
      const layer = (period: number, distance: number, color: string, draw: (x: number) => void) => {
        c.fillStyle = color;
        for (let x = -period * 2 - (slide(distance) % period); x < 1500; x += period) draw(x);
      };
      c.fillStyle = '#ffd98a';
      c.beginPath();
      c.arc(170, 122, 70, 0, 7);
      c.fill();
      layer(190, 190, '#d9674a', (x) => {
        c.beginPath();
        c.moveTo(x - 60, ground);
        c.lineTo(x + 95, 130);
        c.lineTo(x + 250, ground);
        c.fill();
      });
      layer(570, 570, '#9c3a56', (x) => {
        c.fillRect(x, 352, 572, 200);
        c.beginPath();
        c.ellipse(x + 240, 366, 230, 62, 0, 0, 7);
        c.fill();
        // A windmill on the hill
        c.beginPath();
        c.moveTo(x + 205, 330);
        c.lineTo(x + 217, 232);
        c.lineTo(x + 263, 232);
        c.lineTo(x + 275, 330);
        c.fill();
        for (let i = 0; i < 4; i++) {
          c.save();
          c.translate(x + 240, 238);
          c.rotate((i * Math.PI) / 2 + 0.5);
          c.fillRect(-8, 0, 17, 78);
          c.restore();
        }
      });
      c.fillStyle = '#3a1440';
      c.fillRect(-900, ground, 3000, 900);
      const travelled = part * nearest;
      const stride = 71.25;
      const swing = Math.sin((travelled / (stride * 2)) * Math.PI * 2);
      const hip: Point = [330, ground - 116 + Math.abs(swing) * 6];
      const feet = walkingFeet(travelled, stride).map(({ x, lift }): Point => [
        330 + (x - travelled) * 1.15,
        ground - 10 - lift * 44,
      ]) as [Point, Point];
      drawFigure(pen, {
        hip,
        feet,
        lean: 0.18,
        hands: [
          [hip[0] + 18 - swing * 54, hip[1] - 30],
          [hip[0] + 18 + swing * 54, hip[1] - 30],
        ],
      });
      layer(855, nearest, '#3a1440', (x) => {
        for (let i = 0; i < 5; i++) {
          const at = x + i * 171;
          c.beginPath();
          c.moveTo(at, ground + 2);
          c.lineTo(at - 14, ground - 34);
          c.lineTo(at + 12, ground - 12);
          c.lineTo(at + 24, ground - 46);
          c.lineTo(at + 34, ground - 12);
          c.lineTo(at + 60, ground - 30);
          c.lineTo(at + 46, ground + 2);
          c.fill();
        }
        for (const [at, tall] of [[40, 330]] as const) {
          c.fillRect(x + at, ground - tall + 70, 26, tall);
          for (let i = 0; i < 3; i++) {
            c.beginPath();
            c.moveTo(x + at + 13, ground - tall - 40 + i * 62);
            c.lineTo(x + at + 88 + i * 9, ground - tall + 88 + i * 62);
            c.lineTo(x + at - 62 - i * 9, ground - tall + 88 + i * 62);
            c.fill();
          }
        }
      });
      // How far each layer slides in the same time
      for (const [y, distance] of [
        [190, 40],
        [330, 125],
        [486, 330],
      ] as const)
        arrow(
          [
            [724, y],
            [724 - (on ? distance : 330), y],
          ],
          14,
        );
    },
  },
});
