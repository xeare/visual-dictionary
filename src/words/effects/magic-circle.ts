import { defineWord } from '../../dictionary/word';
import { drawFighter, stances, type Stance } from '../../pictures/fight';

const cast: Stance = {
  ...stances.guard,
  hip: 110,
  lean: -0.08,
  feet: [
    [30, 0],
    [-32, 0],
  ],
  hands: [
    [44, 62],
    [-20, 74],
  ],
};

export default defineWord({
  name: 'Magic circle',
  summary: 'Glowing ring of symbols, slowly turning',
  meaning:
    'A glowing circle filled with rings, stars and mysterious symbols appears under or in front of a spellcaster and turns slowly while the spell is being cast.',
  ask: 'Add a magic circle under the caster: glowing rings, a star and evenly spaced symbols lying flat on the ground, turning slowly while casting and fading when the spell ends.',
  right: [
    'Lies flat, in perspective',
    'Turns slowly while the spell lasts',
    'Symbols evenly spaced around the ring',
  ],
  wrong: [
    'A plain empty ring, which reads as a danger marker',
    'A ring bursting outward (that is a shockwave)',
    'Standing upright like a sticker on the screen',
  ],
  searches:
    'rune summoning circle spell ritual pentagram symbols alchemy transmutation glyph seal wizard anime casting ground sigil',
  confusedWith: ['shockwave', 'gobo', 'portal', 'decals', 'summoner'],
  order: 136,
  picture: {
    kind: 'motion',
    background: '#5a3212',
    loop: 4,
    still: 1.9,
    frames: [0.3, 0.9, 1.6, 2.3, 3.6],
    draw(pen, time, on) {
      const { c, floor, ease } = pen;
      floor(300);
      const shown = ease((time - 0.5) / 0.5) * (1 - ease((time - 3.1) / 0.4));
      const turn = time * 0.42;
      if (on && shown > 0) {
        c.save();
        c.translate(380, 402);
        c.scale(1, 0.32);
        const glow = c.createRadialGradient(0, 0, 40, 0, 0, 372);
        glow.addColorStop(0, `rgba(60, 230, 255, ${0.5 * shown})`);
        glow.addColorStop(0.85, `rgba(40, 200, 255, ${0.28 * shown})`);
        glow.addColorStop(1, 'rgba(40, 200, 255, 0)');
        c.fillStyle = glow;
        c.fillRect(-400, -400, 800, 800);
        c.globalAlpha = shown;
        c.strokeStyle = c.fillStyle = '#b8fbff';
        c.lineJoin = 'round';
        const grown = 0.7 + 0.3 * shown;
        c.scale(grown, grown);
        const ring = (r: number, wide: number) => {
          c.lineWidth = wide;
          c.beginPath();
          c.arc(0, 0, r, 0, 7);
          c.stroke();
        };
        ring(340, 14);
        ring(252, 9);
        ring(120, 9);
        // Invented symbols between the two outer rings
        const marks: ((r: number) => void)[] = [
          (r) => {
            c.moveTo(-r, r);
            c.lineTo(0, -r);
            c.lineTo(r, r);
            c.closePath();
          },
          (r) => {
            c.arc(0, 0, r * 0.95, 0.6, 5.6);
            c.moveTo(r * 0.2, 0);
            c.arc(0, 0, r * 0.2, 0, 7);
          },
          (r) => {
            c.moveTo(0, -r * 1.2);
            c.lineTo(0, r * 1.2);
            c.moveTo(-r, -r * 0.3);
            c.lineTo(0, r * 0.5);
            c.lineTo(r, -r * 0.3);
          },
          (r) => {
            c.moveTo(0, -r * 1.2);
            c.lineTo(r, 0);
            c.lineTo(0, r * 1.2);
            c.lineTo(-r, 0);
            c.closePath();
          },
        ];
        for (let i = 0; i < 12; i++) {
          c.save();
          c.rotate(turn + (i * Math.PI) / 6);
          c.translate(0, -296);
          c.lineWidth = 9;
          c.beginPath();
          marks[i % 4]!(25);
          c.stroke();
          c.restore();
        }
        // A six-pointed star turning the other way
        for (const flip of [0, Math.PI / 3]) {
          c.lineWidth = 10;
          c.beginPath();
          for (let i = 0; i < 3; i++) {
            const a = -turn * 1.5 + flip + (i * Math.PI * 2) / 3;
            c.lineTo(Math.cos(a) * 246, Math.sin(a) * 246);
          }
          c.closePath();
          c.stroke();
        }
        c.restore();
      }
      const breath = 2 * Math.sin((time / 4) * Math.PI * 4);
      drawFighter(pen, 380, 412, { ...cast, hip: 110 + breath }, { size: 1.12, sword: 0 });
      // The spell itself, in both versions
      const [ox, oy, r] = [392, 74 - breath, 34 * ease((time - 0.5) / 0.9) * (1 - ease((time - 3.1) / 0.4))];
      if (r > 1) {
        const light = c.createRadialGradient(ox, oy, 0, ox, oy, r * 2);
        light.addColorStop(0, '#ffffff');
        light.addColorStop(0.45, '#8ff4ff');
        light.addColorStop(0.55, 'rgba(80, 220, 255, 0.5)');
        light.addColorStop(1, 'rgba(60, 200, 255, 0)');
        c.fillStyle = light;
        c.fillRect(ox - r * 2, oy - r * 2, r * 4, r * 4);
      }
    },
  },
});
