import { defineWord } from '../../dictionary/word';
import type { Pen } from '../../pictures/picture';

const ground = 484;

/** A knight. `more` 0 is lifelike, 1 has huge hands, boots, shoulders and hammer on small joints. */
function knight({ c, limb, mix }: Pen, more: number, bob: number) {
  const m = (plain: number, bold: number) => mix(plain, bold, more);
  const hip = -m(196, 142);
  const neck = hip - m(148, 172) + bob;
  const wide = m(48, 74);
  const ball = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  for (const side of [-1, 1]) {
    limb(
      [
        [side * m(22, 30), hip],
        [side * m(28, 52), -30],
      ],
      m(32, 28),
      '#3a4260',
    );
    c.fillStyle = '#7c8799';
    c.beginPath();
    c.roundRect(side * m(30, 58) - m(23, 54), -m(44, 84), m(50, 112), m(44, 84), m(12, 26));
    c.fill();
  }
  const hand: [number, number] = [wide + m(56, 98), neck + m(138, 152)];
  // The hammer stands beside, held near its head
  c.save();
  c.translate(hand[0], hand[1]);
  c.rotate(0.16);
  c.fillStyle = '#6b3f22';
  c.fillRect(-m(6, 11), -m(150, 190), m(12, 22), m(210, 250));
  c.fillStyle = '#aab4c4';
  c.beginPath();
  c.roundRect(-m(38, 98), -m(184, 280), m(76, 196), m(46, 118), m(8, 20));
  c.fill();
  c.fillStyle = '#ffc93c';
  c.fillRect(-m(7, 16), -m(184, 280), m(14, 32), m(46, 118));
  c.restore();
  const off: [number, number] = [-wide - m(28, 62), neck + m(152, 168)];
  limb([[-wide, neck + 28], [-wide - m(20, 52), neck + 92], off], m(28, 24), '#3a4260');
  // Body
  c.fillStyle = '#c23d3d';
  c.beginPath();
  c.moveTo(-wide, neck + 6);
  c.lineTo(wide, neck + 6);
  c.lineTo(m(38, 34), hip + 22);
  c.lineTo(-m(38, 34), hip + 22);
  c.fill();
  c.fillStyle = '#6b3f22';
  c.fillRect(-m(40, 40), hip - 6, m(80, 80), m(16, 26));
  limb([[wide, neck + 28], [wide + m(30, 66), neck + 84], hand], m(28, 24), '#3a4260');
  for (const side of [-1, 1]) ball(side * (wide + m(2, 20)), neck + m(24, 20), m(27, 62), '#8d99ad');
  ball(...hand, m(19, 46), '#7c8799');
  ball(...off, m(19, 46), '#7c8799');
  // Head
  const r = m(36, 33);
  ball(0, neck - r * 0.8, r, '#ffd9ab');
  c.fillStyle = '#8d99ad';
  c.beginPath();
  c.arc(0, neck - r * 0.9, r * 1.12, Math.PI, 0);
  c.fill();
  c.fillStyle = '#17130f';
  for (const side of [-1, 1]) {
    c.beginPath();
    c.ellipse(side * r * 0.4, neck - r * 0.55, 4.5, 7, 0, 0, 7);
    c.fill();
  }
}

export default defineWord({
  name: 'Exaggerated proportions',
  summary: 'Important parts drawn far too big',
  meaning:
    'The parts that tell you who a character is, such as hands, weapon or shoulders, are made much larger than in real life, and the rest smaller. They read instantly, even from far away.',
  ask: 'Exaggerate the proportions: make the hands, boots, shoulders and weapon about twice their real size, shrink the head, waist and joints, and keep the same outfit and overall height.',
  right: ['You notice the big parts first', 'Thick and thin parts next to each other'],
  wrong: [
    'Lifelike proportions that look weak from far away',
    'Everything scaled up equally',
    'A huge head on a tiny body (that is chibi)',
  ],
  searches:
    'big hands huge weapon warcraft stylized hero shapes oversized sword shoulders cartoon chunky caricature realistic looks weak small on screen',
  confusedWith: ['chibi', 'shape-language', 'readable-silhouette', 'taper', 'wonky-shapes'],
  order: 86,
  picture: {
    kind: 'motion',
    background: '#c9853a',
    loop: 2.4,
    still: 0,
    frames: [0, 0.4, 0.8, 1.2, 1.8],
    draw(pen, time, on) {
      const { c, floor } = pen;
      floor(ground);
      const bob = 4 - 4 * Math.cos((time / 2.4) * Math.PI * 4);
      if (on) {
        // Faint: the same knight before
        c.save();
        c.globalAlpha = 0.28;
        c.translate(104, ground);
        c.scale(0.9, 0.9);
        knight(pen, 0, 0);
        c.restore();
      }
      c.save();
      c.translate(on ? 420 : 370, ground);
      knight(pen, on ? 1 : 0, bob);
      c.restore();
    },
  },
});
