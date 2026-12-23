import { defineWord } from '../../dictionary/word';

type Face = { mouth: [number, number, number, number]; brow: [number, number]; eye: number; cheek: number };
// Mouth: half width, how far the corners rise, opening, roundness. Brow: height, slant.
const faces: Face[] = [
  { mouth: [58, 4, 3, 0], brow: [0, 0], eye: 1, cheek: 0 },
  { mouth: [104, 46, 52, 0.25], brow: [16, -6], eye: 0.62, cheek: 1 },
  { mouth: [36, 0, 78, 1], brow: [44, -8], eye: 1.35, cheek: 0 },
  { mouth: [70, -34, 8, 0], brow: [-20, 22], eye: 0.66, cheek: 0 },
];
export default defineWord({
  name: 'Morph targets',
  summary: 'Shapes that melt into each other',
  meaning:
    'Several sculpted versions of the same shape, such as a neutral, smiling and shocked face, are mixed by sliders to get every expression in between. Also called blend shapes.',
  ask: 'Use morph targets for the face: sculpt a few key expressions on the same mesh and mix between them smoothly, so any blend of expressions is possible.',
  right: ['Expressions flow into each other', 'Mixing two gives a believable third'],
  wrong: ['A frozen face while talking', 'Faces swapped instantly like masks'],
  searches:
    'face expression facial smile blend shapes shape keys talking lip sync emotion mask frozen face angry happy',
  confusedWith: ['animation-blending', 'squash-and-stretch', 'eye-blinking'],
  order: 80,
  picture: {
    kind: 'motion',
    background: '#1f7a8c',
    loop: 6,
    still: 1.85,
    frames: [0.2, 1.05, 1.9, 3.4, 4.9],
    draw({ c, ease, mix, limb }, time, on) {
      const at = on ? time / 1.5 : 0;
      const from = Math.floor(at) % 4;
      const [a, b] = [faces[from]!, faces[(from + 1) % 4]!];
      const amount = ease(((at % 1) - 0.45) / 0.55);
      const m = a.mouth.map((v, i) => mix(v, b.mouth[i]!, amount)) as Face['mouth'];
      const [brow, slant] = [mix(a.brow[0], b.brow[0], amount), mix(a.brow[1], b.brow[1], amount)];
      const eye = mix(a.eye, b.eye, amount);
      const cheek = mix(a.cheek, b.cheek, amount);
      c.fillStyle = '#ffc93c';
      c.beginPath();
      c.roundRect(205, 46 - m[2] * 0.12, 350, 415 + m[2] * 0.42, 150);
      c.fill();
      c.fillStyle = '#ff8a5a';
      c.globalAlpha = 0.25 + cheek * 0.5;
      for (const side of [-1, 1]) {
        c.beginPath();
        c.ellipse(380 + side * 122, 292 - cheek * 14, 30, 22, 0, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
      for (const side of [-1, 1]) {
        c.fillStyle = '#fff';
        c.beginPath();
        c.ellipse(380 + side * 72, 218, 40, 46 * eye, 0, 0, 7);
        c.fill();
        c.fillStyle = '#17130f';
        c.beginPath();
        c.ellipse(380 + side * 68, 220, 17, Math.min(20, 44 * eye), 0, 0, 7);
        c.fill();
        limb(
          [
            [380 + side * 32, 146 - brow + slant],
            [380 + side * 74, 138 - brow],
            [380 + side * 114, 148 - brow - slant * 0.6],
          ],
          15,
          '#7a4a10',
        );
      }
      const [half, rise, open, round] = m;
      const y = 350;
      c.fillStyle = '#5a1420';
      c.strokeStyle = '#17130f';
      c.lineWidth = 11;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(380 - half, y - rise);
      c.bezierCurveTo(
        380 - half * 0.6,
        y - rise * 0.2 - open * round,
        380 + half * 0.6,
        y - rise * 0.2 - open * round,
        380 + half,
        y - rise,
      );
      c.bezierCurveTo(
        380 + half * 0.7,
        y + open * 1.15 + rise * 0.3,
        380 - half * 0.7,
        y + open * 1.15 + rise * 0.3,
        380 - half,
        y - rise,
      );
      c.closePath();
      c.fill();
      c.stroke();
    },
  },
});
