import { defineWord } from '../../dictionary/word';
import type { Pen } from '../../pictures/picture';

const ink = '#17130f';
type Kind = 'round' | 'square' | 'sharp';
interface Look {
  main: string;
  dark: string;
  skin: string;
}
const cast: [Kind, Look][] = [
  ['round', { main: '#ffc93c', dark: '#e08a1e', skin: '#ffe6bd' }],
  ['square', { main: '#4f8df0', dark: '#2a55a8', skin: '#f0c9a0' }],
  ['sharp', { main: '#e2405c', dark: '#8c1f45', skin: '#e9d6e8' }],
];

/** One person around the middle of their feet. `kind` null is the one body everybody shares. */
function person({ c }: Pen, kind: Kind | null, { main, dark, skin }: Look) {
  const circle = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  const box = (x: number, y: number, w: number, h: number, r: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x - w / 2, y, w, h, r);
    c.fill();
  };
  const spike = (color: string, ...points: [number, number][]) => {
    c.fillStyle = color;
    c.beginPath();
    for (const point of points) c.lineTo(...point);
    c.fill();
  };
  // Everybody has the same two dots for eyes, so only the shapes change the mood.
  const eyes = (y: number) => {
    circle(-15, y, 7.5, ink);
    circle(15, y, 7.5, ink);
  };
  if (kind === 'round') {
    circle(-38, -16, 25, dark);
    circle(38, -16, 25, dark);
    circle(-92, -112, 25, skin);
    circle(92, -112, 25, skin);
    circle(0, -100, 88, main);
    circle(0, -88, 50, '#ffe9a8');
    circle(-46, -254, 24, dark);
    circle(46, -254, 24, dark);
    circle(0, -216, 62, dark);
    circle(0, -204, 52, skin);
    eyes(-206);
  } else if (kind === 'square') {
    box(-44, -58, 62, 58, 3, dark);
    box(44, -58, 62, 58, 3, dark);
    box(-103, -204, 48, 136, 3, dark);
    box(103, -204, 48, 136, 3, dark);
    box(-103, -86, 54, 46, 3, skin);
    box(103, -86, 54, 46, 3, skin);
    box(0, -214, 168, 166, 4, main);
    box(0, -108, 168, 28, 0, dark);
    box(0, -112, 40, 36, 0, '#cfe0ff');
    box(0, -300, 100, 90, 4, dark);
    box(0, -276, 84, 56, 2, skin);
    eyes(-250);
  } else if (kind === 'sharp') {
    spike(dark, [-60, 0], [-10, -34], [-2, 0]);
    spike(dark, [60, 0], [10, -34], [2, 0]);
    spike(dark, [-20, -206], [-118, -238], [-52, -128]);
    spike(dark, [20, -206], [118, -238], [52, -128]);
    spike(skin, [-60, -150], [-116, -64], [-48, -112]);
    spike(skin, [60, -150], [116, -64], [48, -112]);
    spike(main, [0, -270], [-88, -22], [-44, -44], [0, -14], [44, -44], [88, -22]);
    spike('#ff8c96', [-24, -180], [24, -180], [0, -84]);
    spike(dark, [-58, -262], [-66, -350], [0, -292], [66, -350], [58, -262], [0, -176]);
    spike(skin, [-46, -258], [46, -258], [0, -190]);
    eyes(-240);
  } else {
    box(-26, -84, 36, 84, 16, dark);
    box(26, -84, 36, 84, 16, dark);
    box(-66, -196, 30, 112, 15, dark);
    box(66, -196, 30, 112, 15, dark);
    circle(-66, -84, 16, skin);
    circle(66, -84, 16, skin);
    box(0, -204, 106, 136, 34, main);
    box(0, -104, 106, 20, 0, dark);
    box(0, -300, 92, 100, 42, dark);
    box(0, -284, 78, 80, 34, skin);
    eyes(-246);
  }
}

export default defineWord({
  name: 'Shape language',
  summary: 'Round friend, square guard, spiky villain',
  meaning:
    'Each character is built from one basic shape, repeated everywhere. Circles feel friendly, squares feel strong and dependable, triangles feel sharp and dangerous.',
  ask: 'Use shape language: build this character from one repeated basic shape (circles for friendly, squares for sturdy, triangles for dangerous) across body, head, hands and gear, not one shared body in new colors.',
  right: ['You sense the personality from the shapes alone', 'The same shape returns in head, body and gear'],
  wrong: [
    'Everyone sharing one body in different colors',
    'Every shape used at once, so none of them says anything',
  ],
  searches:
    'character design circle square triangle round friendly cute villain evil spiky pointy sturdy tank boxy personality everyone looks the same generic body cartoon',
  confusedWith: [
    'readable-silhouette',
    'palette-swap',
    'chibi',
    'rubber-hose',
    'exaggerated-proportions',
    'taper',
    'wonky-shapes',
  ],
  order: 100,
  picture: {
    kind: 'motion',
    background: '#2c7a78',
    loop: 3,
    still: 0,
    frames: [0, 0.5, 1.2, 1.9, 2.6],
    draw(pen, time, on) {
      const { c, floor } = pen;
      const ground = 470;
      floor(ground);
      cast.forEach(([kind, look], i) => {
        // They hop one after the other
        const hop = Math.max(0, Math.sin(((time - 0.2 - i * 0.7) / 0.6) * Math.PI));
        const up = time > 0.2 + i * 0.7 && time < 0.8 + i * 0.7 ? hop * 34 : 0;
        const x = 132 + i * 248;
        c.fillStyle = '#0005';
        c.beginPath();
        c.ellipse(x, ground + 6, 88 - up, 13, 0, 0, 7);
        c.fill();
        c.save();
        c.translate(x, ground - up);
        person(pen, on ? kind : null, look);
        c.restore();
        if (!on) return;
        // Faint: the one shape each is made of
        c.strokeStyle = '#fffa';
        c.lineWidth = 7;
        c.lineJoin = 'round';
        c.beginPath();
        if (kind === 'round') c.arc(x, 58, 34, 0, 7);
        else if (kind === 'square') c.rect(x - 32, 26, 64, 64);
        else {
          c.moveTo(x, 20);
          c.lineTo(x + 38, 88);
          c.lineTo(x - 38, 88);
          c.closePath();
        }
        c.stroke();
      });
    },
  },
});
