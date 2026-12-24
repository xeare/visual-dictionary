import { defineWord } from '../../dictionary/word';
import type { Pen } from '../../pictures/picture';

const ink = '#17130f';
const tall = 430;

/** The fighter, always equally tall. `heads` is how many of its own heads fit in that height. */
function hero({ c }: Pen, heads: number, bob: number) {
  const chibi = heads < 4;
  const head = tall / heads;
  const neck = -(tall - head * (chibi ? 0.94 : 1.02));
  const hip = neck * (chibi ? 0.42 : 0.53);
  const wide = chibi ? 54 : 41;
  const fill = (color: string, path: () => void) => {
    c.fillStyle = color;
    c.beginPath();
    path();
    c.fill();
  };
  const line = (color: string, width: number, ...points: [number, number][]) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    for (const point of points) c.lineTo(...point);
    c.stroke();
  };
  const limb = chibi ? 34 : 25;
  const top = neck + bob;
  const reach = (hip - neck) * (chibi ? 0.62 : 1.02);
  // Scarf tail, legs, boots
  line(
    '#e09a16',
    chibi ? 30 : 22,
    [-10, top + 14],
    [-wide - 34, top + 42 + bob],
    [-wide - 74, top + 34 - bob],
  );
  for (const side of [-1, 1]) {
    line('#2b3350', limb, [side * wide * 0.48, hip], [side * wide * 0.56, -20]);
    fill('#5a331d', () =>
      c.roundRect(
        side * wide * 0.56 - limb * 0.72 + side * 4,
        chibi ? -36 : -46,
        limb * 1.44,
        chibi ? 36 : 46,
        10,
      ),
    );
  }
  // Sword, held out to the side
  const hand: [number, number] = [wide + (chibi ? 34 : 42), top + 24 + reach * 0.62];
  c.save();
  c.translate(...hand);
  c.rotate(0.42);
  fill('#e9f2f7', () => {
    for (const [x, y] of [
      [-9, -20],
      [-9, -138],
      [0, -156],
      [9, -138],
      [9, -20],
    ] as const)
      c.lineTo(x, y);
  });
  fill('#5a331d', () => c.roundRect(-25, -26, 50, 12, 5));
  fill('#5a331d', () => c.roundRect(-6, -20, 12, 40, 5));
  c.restore();
  // Coat and arms
  line(
    '#2a6fd6',
    limb * 0.86,
    [-wide * 0.8, top + 26],
    [-wide - 20, top + 24 + reach * 0.5],
    [-wide - 14, top + 24 + reach],
  );
  fill('#3f8cf5', () => {
    for (const [x, y] of [
      [-wide * 0.86, top + 8],
      [wide * 0.86, top + 8],
      [wide * 1.22, hip + 34],
      [-wide * 1.22, hip + 34],
    ] as const)
      c.lineTo(x, y);
  });
  fill('#5a331d', () => c.rect(-wide * 1.05, hip - 8, wide * 2.1, 14));
  line('#2a6fd6', limb * 0.86, [wide * 0.8, top + 26], [wide + 14, top + 24 + reach * 0.5], hand);
  for (const [x, y] of [hand, [-wide - 14, top + 24 + reach]] as const)
    fill('#ffd9ab', () => c.arc(x, y, limb * 0.55, 0, 7));
  // Head: everything on it scales with it, and only the eyes grow further
  const r = head / 2;
  c.save();
  c.translate(0, top - r * 0.96);
  fill('#ffd9ab', () => c.ellipse(0, 0, r * (chibi ? 1.08 : 0.86), r, 0, 0, 7));
  for (const side of [-1, 1]) {
    const eye = chibi ? 0.2 : 0.1;
    fill(ink, () => c.ellipse(side * r * 0.42, r * 0.3, r * eye, r * eye * 1.45, 0, 0, 7));
    if (chibi) fill('#fff', () => c.arc(side * r * 0.42 + r * 0.06, r * 0.18, r * 0.07, 0, 7));
  }
  line(ink, r * 0.05, [-r * 0.09, r * 0.68], [0, r * 0.72], [r * 0.09, r * 0.68]);
  const brim = r * (chibi ? 1.2 : 1);
  fill('#a85a2c', () => c.ellipse(0, -r * 0.12, brim * 0.97, r * 0.98, 0, Math.PI, Math.PI * 2));
  line('#5a331d', r * 0.2, [0, -r * 1.06], [-r * 0.06, -r * 1.2]);
  fill('#5a331d', () => c.roundRect(-brim, -r * 0.22, brim * 2, r * 0.24, r * 0.12));
  c.restore();
  fill('#ffc93c', () => c.roundRect(-wide * 0.82, top - 7, wide * 1.64, chibi ? 32 : 27, 14));
}

export default defineWord({
  name: 'Chibi',
  summary: 'Huge head on a tiny body',
  meaning:
    'The character keeps the same clothes and features, but the head takes up a third to half of the total height, with big eyes and short, stubby limbs. It looks cute and stays readable when small.',
  ask: 'Give this character chibi proportions: about 2.5 heads tall, with a huge head, big eyes and short stubby limbs. Keep the signature outfit and drop small details. Do not just scale the whole character down.',
  right: [
    'The head is a third to half of the height',
    'Short, thick arms and legs',
    'Still clearly the same character',
  ],
  wrong: [
    'The same long body, only smaller',
    'A big head on long, thin legs',
    'Different basic shapes for each personality (that is shape language)',
  ],
  searches:
    'super deformed sd big head small body cute anime mini character bobblehead funko nendoroid stubby kawaii childlike proportions heads tall cartoon tiny',
  confusedWith: ['shape-language', 'readable-silhouette', 'exaggerated-proportions'],
  order: 90,
  picture: {
    kind: 'motion',
    background: '#8a4fb0',
    loop: 2.4,
    still: 0,
    frames: [0, 0.4, 0.8, 1.2, 1.8],
    draw(pen, time, on) {
      const { c, floor } = pen;
      const ground = 488;
      floor(ground);
      const heads = on ? 2.5 : 7;
      const bob = 5 - 5 * Math.cos((time / 2.4) * Math.PI * 4);
      if (on) {
        // Faint: the same character before
        c.save();
        c.globalAlpha = 0.3;
        c.translate(130, ground);
        hero(pen, 7, 0);
        c.restore();
      }
      c.save();
      c.translate(405, ground);
      hero(pen, heads, bob);
      c.restore();
      // A ruler that counts in heads
      const size = tall / heads;
      for (let i = 0; i < heads; i++) {
        const part = Math.min(1, heads - i);
        const y = ground - tall + i * size;
        c.fillStyle = i ? '#fff4' : '#ffc93c';
        c.beginPath();
        c.roundRect(662, y + 3, 44, size * part - 6, 10);
        c.fill();
      }
    },
  },
});
