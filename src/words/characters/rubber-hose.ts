import { defineWord } from '../../dictionary/word';
import type { Pen } from '../../pictures/picture';

type Point = [number, number];
const [black, white, skin, red, green] = ['#1b1613', '#ffffff', '#ffe9c4', '#d8392f', '#2f7d4f'];
const pieces = 24;
const loop = 2.4;

/** A tube of fixed length: walks along it, turning a little at every step. */
function tube([x, y]: Point, length: number, direction: (along: number) => number): Point[] {
  const points: Point[] = [[x, y]];
  for (let i = 0; i < pieces; i++) {
    const angle = direction((i + 0.5) / pieces);
    x += (Math.cos(angle) * length) / pieces;
    y += (Math.sin(angle) * length) / pieces;
    points.push([x, y]);
  }
  return points;
}

/** The even bow a tube of this length makes between two points. `side` picks which way it bulges. */
function bow(from: Point, to: Point, length: number, side: number): Point[] {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const straight = Math.min(1, Math.hypot(dx, dy) / length);
  let [low, high] = [0.001, 3];
  for (let i = 0; i < 24; i++) {
    const half = (low + high) / 2;
    if (Math.sin(half) / half > straight) low = half;
    else high = half;
  }
  return tube(from, length, (along) => Math.atan2(dy, dx) + side * low * (1 - 2 * along));
}

/** The same limb with two stiff bones: same length, same ends, one sharp corner. */
function bones(points: Point[], length: number): Point[] {
  const [from, middle, to] = [points[0]!, points[pieces / 2]!, points[pieces]!];
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const reach = Math.hypot(dx, dy);
  const side = (middle[0] - from[0]) * -dy + (middle[1] - from[1]) * dx > 0 ? 1 : -1;
  const out = (Math.sqrt(Math.max(0, length ** 2 - reach ** 2)) / 2) * side;
  const corner: Point = [
    (from[0] + to[0]) / 2 - (dy / reach) * out,
    (from[1] + to[1]) / 2 + (dx / reach) * out,
  ];
  return [from, corner, to];
}

function limb({ c, limb: line }: Pen, points: Point[], length: number, on: boolean) {
  if (on) return line(points, 25, black);
  const jointed = bones(points, length);
  line(jointed, 25, black);
  // A pin through the elbow or knee
  c.fillStyle = '#b9aca0';
  c.beginPath();
  c.arc(...jointed[1]!, 7, 0, 7);
  c.fill();
}

function glove({ c, limb: line }: Pen, points: Point[], side: number) {
  const [before, hand] = points.slice(-2) as [Point, Point];
  c.save();
  c.translate(...hand);
  c.rotate(Math.atan2(hand[1] - before[1], hand[0] - before[0]));
  c.scale(1, side);
  for (const [width, color] of [
    [25, black],
    [16, white],
  ] as const) {
    const grown = width === 25 ? 5 : 0;
    for (const turn of [-0.5, 0, 0.5])
      line(
        [
          [18, turn * 22],
          [18 + Math.cos(turn) * 30, turn * 22 + Math.sin(turn) * 30],
        ],
        width,
        color,
      );
    line(
      [
        [10, -14],
        [16, -36],
      ],
      width,
      color,
    );
    c.fillStyle = color;
    c.beginPath();
    c.arc(14, 0, 24 + grown, 0, 7);
    c.fill();
  }
  line(
    [
      [-10, -16],
      [-10, 16],
    ],
    15,
    white,
  );
  c.restore();
}

export default defineWord({
  name: 'Rubber hose',
  summary: 'Arms and legs bend like tubes',
  meaning:
    'An old cartoon style from the 1920s and 1930s. Arms and legs are soft tubes with no elbows or knees, so every movement runs through them as one smooth curve.',
  ask: 'Animate the character in rubber hose style: draw each arm and leg as one smooth, bendy curve of even thickness, with movement flowing along it. No elbows, no knees, no straight bones.',
  right: [
    'Limbs form one smooth curve, never a corner',
    'The same thickness from shoulder to glove',
    'Movement ripples from the body out to the hands',
  ],
  wrong: [
    'A sharp corner at an elbow or knee',
    'The whole body squeezing and swelling (that is squash and stretch)',
    'Limp arms that only dangle, with no rhythm',
  ],
  searches:
    'noodle arms bendy limbs wobbly spaghetti no joints old cartoon 1920s 1930s vintage retro cuphead steamboat black and white gloves pie eyes dancing wiggly tubes',
  confusedWith: ['squash-and-stretch', 'overlapping-action', 'shape-language'],
  order: 95,
  picture: {
    kind: 'motion',
    background: '#c48a1a',
    loop,
    still: 0.45,
    frames: [0, 0.3, 0.6, 0.9, 1.2],
    draw(pen, time, on) {
      const { c, floor } = pen;
      const ground = 478;
      floor(ground);
      const beat = (time / loop) * Math.PI * 2;
      const sway = Math.sin(beat);
      const dip = Math.cos(beat * 2);
      const [x, y] = [380 + sway * 46, 296 + dip * 16];
      // Legs: the feet stay put, the body dances above them
      for (const side of [-1, 1]) {
        const lift = Math.max(0, side * -sway) ** 2 * 34;
        const foot: Point = [380 + side * 92, ground - 24 - lift];
        limb(pen, bow([x + side * 26, y + 36], foot, 212, -side), 212, on);
        c.save();
        c.translate(...foot);
        c.rotate((side * -lift) / 90);
        c.fillStyle = green;
        c.strokeStyle = black;
        c.lineWidth = 6;
        c.beginPath();
        c.ellipse(side * 22, 4, 46, 21, 0, 0, 7);
        c.fill();
        c.stroke();
        c.restore();
      }
      // Arms: a wave runs from the shoulder to the hand, the two sides taking turns
      const arms = [-1, 1].map((side) => {
        const up = (along: number) =>
          0.75 * Math.sin(beat + (side > 0 ? 0 : Math.PI) - 1.5 * along) + 2 * along - 0.75;
        return tube([x + side * 34, y - 52], 205, (along) => (side > 0 ? -up(along) : Math.PI + up(along)));
      });
      arms.forEach((points) => limb(pen, points, 205, on));
      // Body, head and hat
      c.save();
      c.translate(x, y);
      c.rotate(sway * 0.1);
      c.fillStyle = black;
      c.beginPath();
      c.ellipse(0, -14, 48, 62, 0, 0, 7);
      c.fill();
      c.fillStyle = green;
      c.beginPath();
      c.ellipse(0, 4, 52, 48, 0, 0, Math.PI);
      c.fill();
      // A bow tie
      for (const side of [-1, 1]) {
        c.fillStyle = red;
        c.beginPath();
        c.moveTo(0, -52);
        c.lineTo(side * 24, -66);
        c.lineTo(side * 24, -38);
        c.fill();
      }
      c.translate(0, -122);
      c.rotate(sway * 0.12);
      c.strokeStyle = black;
      c.lineWidth = 6;
      c.fillStyle = skin;
      c.beginPath();
      c.arc(0, 0, 62, 0, 7);
      c.fill();
      c.stroke();
      for (const eye of [-20, 20]) {
        c.fillStyle = black;
        c.beginPath();
        c.ellipse(eye, -8, 11, 21, 0, 0, 7);
        c.fill();
        // The slice cut out of the eye
        c.fillStyle = skin;
        c.beginPath();
        c.moveTo(eye, -8);
        c.lineTo(eye + 16, -24);
        c.lineTo(eye + 16, -8);
        c.fill();
      }
      c.lineCap = 'round';
      c.beginPath();
      c.arc(0, 8, 32, 0.35, Math.PI - 0.35);
      c.stroke();
      c.fillStyle = black;
      c.beginPath();
      c.ellipse(0, 16, 11, 8, 0, 0, 7);
      c.fill();
      c.fillStyle = green;
      c.beginPath();
      c.arc(0, -46, 40, Math.PI, 0);
      c.closePath();
      c.fill();
      c.stroke();
      c.beginPath();
      c.roundRect(-60, -52, 120, 15, 8);
      c.fill();
      c.stroke();
      c.restore();
      arms.forEach((points, i) => glove(pen, on ? points : bones(points, 205), i ? 1 : -1));
    },
  },
});
