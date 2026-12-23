import { defineWord } from '../../dictionary/word';
import { drawFigure, type Pose } from '../../pictures/figure';
import type { Pen } from '../../pictures/picture';

type Point = [number, number];
const background = '#3f7f4f';

/** Standing at rest; `breath` is 0 with empty lungs and 1 with full ones. Much bigger than in life. */
function standing(breath: number, colors: [string, string, string]): Pose {
  const hip: Point = [0, -118 - 8 * breath];
  const lean = 0.1 - 0.16 * breath;
  const shoulder: Point = [Math.sin(lean) * 74, hip[1] - Math.cos(lean) * 74];
  return {
    hip,
    lean,
    colors,
    feet: [
      [20, -10],
      [-26, -10],
    ],
    hands: [
      [shoulder[0] - 20 - 10 * breath, shoulder[1] + 82],
      [shoulder[0] + 26, shoulder[1] + 82],
    ],
  };
}

/** The figure with a chest that fills up. `eye` false leaves a plain shape for outlines. */
function person(pen: Pen, breath: number, colors: [string, string, string], eye = true) {
  const { c } = pen;
  const pose = standing(breath, colors);
  const lean = pose.lean!;
  drawFigure(pen, {
    ...pose,
    held: () => {
      c.fillStyle = colors[0];
      c.beginPath();
      c.ellipse(
        Math.sin(lean) * 56 + 3 + 15 * breath,
        pose.hip[1] - 52 - 3 * breath,
        24 + 13 * breath,
        32 + 7 * breath,
        lean,
        0,
        7,
      );
      c.fill();
      if (eye) return;
      c.beginPath();
      c.arc(Math.sin(lean) * 118 + 4, pose.hip[1] - Math.cos(lean) * 118, 34, 0, 7);
      c.fill();
    },
  });
}

export default defineWord({
  name: 'Idle breathing',
  summary: 'Chest rises and falls while waiting',
  meaning:
    'When a character just stands there, the chest, shoulders and arms keep slowly rising and falling, so it looks alive instead of like a statue.',
  ask: 'Add a breathing idle: a seamless 3 to 4 second loop where chest and shoulders rise and fall 1 to 2 cm and the arms follow. Never freeze a standing character.',
  right: ['Chest, shoulders and arms move, feet stay put', 'Quicker breaths after a fight'],
  wrong: [
    'A frozen statue',
    'The whole body sliding up and down like a lift',
    'So strong that it looks out of breath',
  ],
  searches:
    'idle standing still statue frozen lifeless dead alive breathe chest waiting loop mannequin doing nothing stand animation',
  confusedWith: ['idle-break', 'moving-hold', 'body-bob'],
  order: 2,
  picture: {
    kind: 'motion',
    background,
    loop: 3.2,
    still: 0.35,
    frames: [0, 0.55, 1.05, 1.6, 2.4],
    draw(pen, time, on) {
      const { c, arrow } = pen;
      const phase = (time / 3.2) * Math.PI * 2;
      const breath = on ? 0.5 - 0.5 * Math.cos(phase) : 0;
      c.save();
      // Close up: the chest is what moves
      c.translate(360, 668);
      c.scale(2.24, 2.24);
      if (on) {
        // Faint outline of full lungs
        const line = '#a5cfa9';
        for (let i = 0; i < 12; i++) {
          c.save();
          c.translate(Math.cos((i / 6) * Math.PI) * 3, Math.sin((i / 6) * Math.PI) * 3);
          person(pen, 1, [line, line, line], false);
          c.restore();
        }
        person(pen, 1, ['#57935f', '#57935f', '#57935f'], false);
      }
      person(pen, breath, ['#ffc93c', '#c98a1c', '#f0b428']);
      c.restore();
      if (!on) return;
      const flow = Math.sin(phase);
      c.globalAlpha = Math.min(1, Math.abs(flow) * 1.6 + 0.15);
      const [from, to] = flow >= 0 ? [0, 1] : [1, 0];
      const point = (a: Point, b: Point, part: number): Point => [
        a[0] + (b[0] - a[0]) * part,
        a[1] + (b[1] - a[1]) * part,
      ];
      const ways: [Point, Point][] = [
        [
          [520, 285],
          [606, 285],
        ],
        [
          [196, 235],
          [196, 145],
        ],
      ];
      for (const [a, b] of ways) arrow([point(a, b, from), point(a, b, to)], 16);
      c.globalAlpha = 1;
    },
  },
});
