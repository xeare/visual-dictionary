import { defineWord } from '../../dictionary/word';
import type { Pen } from '../../pictures/picture';

/** Body, belly, horns and spots, feet. */
type Palette = [body: string, belly: string, horns: string, feet: string];
const palettes: [Palette, Palette, Palette] = [
  ['#5fbf4a', '#d9f2a0', '#8a5a2b', '#2f7a3a'],
  ['#ee4b2b', '#ffc76b', '#3a1a1a', '#9c2318'],
  ['#58c4f5', '#f2fbff', '#6a5ae0', '#2a6fc0'],
];

/** A stubby horned grub around the middle of its feet. */
function creature({ c }: Pen, [body, belly, horns, feet]: Palette, squash: number) {
  const oval = (x: number, y: number, rx: number, ry: number, color: string, turn = 0) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, turn, 0, 7);
    c.fill();
  };
  c.save();
  c.scale(1 / Math.sqrt(squash), squash);
  for (const x of [-58, 0, 56]) oval(x, -10, 26, 16, feet);
  // Tail
  c.fillStyle = feet;
  c.beginPath();
  c.moveTo(-70, -84);
  c.quadraticCurveTo(-124, -70, -112, -140);
  c.quadraticCurveTo(-86, -112, -60, -122);
  c.fill();
  // Horns
  for (const [x, lean] of [
    [-10, -0.35],
    [50, 0.3],
  ] as const) {
    c.save();
    c.translate(x, -188);
    c.rotate(lean);
    c.fillStyle = horns;
    c.beginPath();
    c.moveTo(-20, 16);
    c.quadraticCurveTo(-18, -40, 8, -66);
    c.quadraticCurveTo(26, -20, 20, 16);
    c.fill();
    c.restore();
  }
  oval(0, -108, 100, 98, body);
  oval(28, -76, 58, 56, belly);
  for (const [x, y, r] of [
    [-58, -146, 18],
    [-76, -98, 13],
    [-46, -54, 14],
    [-18, -186, 11],
  ] as const)
    oval(x, y, r, r, horns);
  for (const x of [12, 62]) {
    oval(x, -132, 20, 25, '#ffffff');
    oval(x + 6, -128, 10, 14, '#17130f');
  }
  c.strokeStyle = '#17130f';
  c.lineWidth = 7;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(38, -96, 18, 0.3, Math.PI - 0.3);
  c.stroke();
  c.restore();
}

export default defineWord({
  name: 'Palette swap',
  summary: 'Same creature, different colors',
  meaning:
    'One character is reused with every color replaced: a green one, a red one, a blue one. Shape and animation stay exactly the same, so new variants are nearly free.',
  ask: 'Make variants by palette swap: keep the same shape and animation, and replace the whole set of colors for each variant. Make the sets clearly different in lightness too, not just slightly tinted.',
  right: [
    'The variants are identical apart from color',
    'Each color set hints at what it does, such as red for fire',
  ],
  wrong: [
    'Color only on marked parts to show a side (that is team colors)',
    'The whole screen tinted (that is color grading)',
  ],
  searches:
    'recolor reskin color variant same enemy different color slime pokemon shiny sub-zero scorpion mario luigi hue shift stronger version cheap variety',
  confusedWith: ['team-colors', 'color-grading', 'shape-language'],
  order: 115,
  picture: {
    kind: 'motion',
    background: '#20304f',
    loop: 2,
    still: 0.5,
    frames: [0, 0.25, 0.5, 0.75, 1.25],
    draw(pen, time, on) {
      const { c, floor } = pen;
      const ground = 384;
      floor(ground);
      const wave = Math.sin((time / 1) * Math.PI * 2);
      const up = Math.max(0, wave) * 44;
      for (let i = 0; i < 3; i++) {
        const palette = palettes[on ? i : 0]!;
        const x = 136 + i * 247;
        c.fillStyle = '#0005';
        c.beginPath();
        c.ellipse(x, ground + 6, 96 - up * 0.5, 14, 0, 0, 7);
        c.fill();
        c.save();
        c.translate(x, ground - up);
        creature(pen, palette, 1 + (wave > 0 ? wave * 0.05 : wave * 0.08));
        c.restore();
        // The four colors it is made of
        palette.forEach((color, k) => {
          c.fillStyle = color;
          c.fillRect(x - 96 + k * 49, 440, 45, 45);
        });
      }
    },
  },
});
