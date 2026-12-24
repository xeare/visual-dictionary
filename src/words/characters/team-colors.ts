import { defineWord } from '../../dictionary/word';
import { drawFighter, stanceAt, stances, type Stance } from '../../pictures/fight';

const size = 0.76;
const swing = (time: number): Stance =>
  stanceAt(
    [
      [0, stances.guard],
      [0.6, stances.windUp],
      [0.8, stances.strike, 'fast'],
      [1.2, stances.followThrough],
      [2, stances.guard],
      [2.4, stances.guard],
    ],
    time,
  );

/** Middle of the hips, ground, way they face, side, and when they swing. Sides are mixed on purpose. */
const fighters: [x: number, ground: number, facing: 1 | -1, side: 0 | 1, starts: number][] = [
  [250, 258, 1, 1, 1.1],
  [440, 258, -1, 0, 0.3],
  [650, 292, -1, 1, 1.7],
  [112, 482, 1, 0, 0],
  [318, 496, -1, 1, 1.4],
  [546, 498, 1, 0, 0.8],
];

export default defineWord({
  name: 'Team colors',
  summary: 'Each side wears its own color',
  meaning:
    'The same few parts of every fighter, such as cape, plume and shield, take the color of their side. In a messy fight you tell friend from enemy at a glance.',
  ask: 'Add team colors: pick a few fixed areas (cape, plume, shield), fill them with one strong color per side, and leave everything else unchanged. Add a different emblem per side for color-blind players.',
  right: ['Friend or enemy is clear at a glance, even far away', 'The same parts are colored on everyone'],
  wrong: ['Recoloring the whole character (that is a palette swap)', 'Two side colors that look alike'],
  searches:
    'red vs blue faction friend or foe enemy ally who is who confusing fight multiplayer uniform team fortress cape shield tell apart',
  confusedWith: ['palette-swap', 'rim-light', 'floating-nameplate'],
  order: 110,
  picture: {
    kind: 'motion',
    background: '#5f7a35',
    loop: 2.4,
    still: 0.7,
    frames: [0, 0.5, 1, 1.5, 2],
    draw(pen, time, on) {
      const { c } = pen;
      const blob = (x: number, y: number, rx: number, ry: number, color: string) => {
        c.fillStyle = color;
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, 7);
        c.fill();
      };
      for (const [x, ground, facing, side, starts] of fighters) {
        const stance = swing((time + starts) % 2.4);
        const color = on ? ['#1f7dff', '#ff3b2f'][side]! : '#a39a8a';
        const shade = on ? ['#1450b8', '#b81f1c'][side]! : '#7c7466';
        blob(x, ground + 4, 62, 11, '#0004');
        c.save();
        c.translate(x, ground);
        c.scale(size * facing, size);
        const [shoulderX, shoulderY] = [Math.sin(stance.lean) * 74, -stance.hip - Math.cos(stance.lean) * 74];
        const flap = Math.sin((time / 2.4) * Math.PI * 4 + starts * 3) * 12;
        // Cape, behind everything
        c.fillStyle = shade;
        c.beginPath();
        c.moveTo(shoulderX + 10, shoulderY - 20);
        c.quadraticCurveTo(shoulderX - 60, shoulderY + 30, -104 + flap, -34);
        c.lineTo(-30 + flap * 0.4, -26);
        c.lineTo(shoulderX + 10, shoulderY + 60);
        c.fill();
        c.restore();
        drawFighter(pen, x, ground, stance, {
          facing,
          size,
          sword: 112,
          colors: ['#d9d3c7', '#8f897d', '#c4bdb0'],
        });
        c.save();
        c.translate(x, ground);
        c.scale(size * facing, size);
        const [headX, headY] = [Math.sin(stance.lean) * 118 + 4, -stance.hip - Math.cos(stance.lean) * 118];
        c.save();
        c.translate(headX, headY);
        c.rotate(stance.lean);
        // Plume
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(14, -30);
        c.quadraticCurveTo(-6, -84, -70, -44);
        c.quadraticCurveTo(-76, -14, -48, 16);
        c.quadraticCurveTo(-46, -24, -4, -30);
        c.fill();
        c.restore();
        // Shield on the back arm
        const [handX, handY] = [shoulderX + stance.hands[1][0], shoulderY - stance.hands[1][1]];
        blob(handX * 0.9, handY + 12, 40, 47, '#3b372f');
        blob(handX * 0.9, handY + 12, 32, 39, color);
        blob(handX * 0.9, handY + 12, 10, 12, '#e9e3d4');
        c.restore();
      }
    },
  },
});
