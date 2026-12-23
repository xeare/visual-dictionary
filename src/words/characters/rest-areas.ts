import { defineWord } from '../../dictionary/word';
import type { Pen } from '../../pictures/picture';

type Pattern = 'studs' | 'waves' | 'scales' | 'weave' | 'bars';
const [gold, steel, dark, blue] = ['#ffd15c', '#8ea2b8', '#2b3442', '#3767b8'];

/** Fills the shape just drawn and covers it in ornament. */
function ornament({ c }: Pen, pattern: Pattern) {
  c.save();
  c.clip();
  c.lineWidth = 5;
  for (let row = 0; row < 24; row++)
    for (let column = -14; column < 15; column++) {
      const [x, y] = [column * 22 + (row % 2) * 11, row * 21 - 6];
      c.strokeStyle = c.fillStyle = (row + column) % 3 ? gold : (row * column) % 2 ? '#ff7a4a' : '#f4fbff';
      c.beginPath();
      if (pattern === 'studs') {
        c.arc(x, y, 6, 0, 7);
        c.fill();
      } else if (pattern === 'waves') c.arc(x, y, 9, 0, Math.PI);
      else if (pattern === 'scales') c.arc(x, y - 8, 12, 0.2, Math.PI - 0.2);
      else if (pattern === 'weave') {
        c.moveTo(x - 9, y - 9);
        c.lineTo(x + 9, y + 9);
        c.moveTo(x + 9, y - 9);
        c.lineTo(x, y);
      } else {
        c.moveTo(x - 6, y - 8);
        c.lineTo(x - 6, y + 8);
        c.moveTo(x + 3, y - 4);
        c.lineTo(x + 3, y + 4);
      }
      if (pattern !== 'studs') c.stroke();
    }
  c.restore();
}

export default defineWord({
  name: 'Rest areas',
  summary: 'Plain areas around the busy spots',
  meaning:
    'Busy detail gathers in one or two important places, usually the face and chest, and everything around it stays plain. The calm parts tell the eye where to look.',
  ask: 'Leave rest areas: gather small details on the head and chest, and keep the other surfaces large and plain. Do not spread trim, rivets and patterns evenly over everything.',
  right: ['Your eye goes straight to the face or chest', 'Big quiet surfaces beside small busy ones'],
  wrong: ['The same amount of detail everywhere', 'No detail at all, so nothing stands out either'],
  searches:
    'too much detail cluttered noisy busy overdetailed armor messy visual noise where to look simplify plain calm breathing room negative space greebles',
  confusedWith: ['value-contrast', 'readable-silhouette'],
  order: 105,
  picture: {
    kind: 'motion',
    background: '#7a2b3d',
    loop: 3,
    still: 0.75,
    frames: [0, 0.6, 1.2, 1.8, 2.4],
    draw(pen, time, on) {
      const { c, floor } = pen;
      floor(478);
      const breath = Math.sin((time / 3) * Math.PI * 2);
      c.save();
      c.translate(380, 0);
      c.scale(1.07, 1.07);
      c.translate(0, -14);
      /** Busy parts get ornament in both pictures, the others only without rest areas. */
      const part = (color: string, pattern: Pattern, trace: () => void, busy = false) => {
        c.fillStyle = color;
        c.beginPath();
        trace();
        c.fill();
        c.save();
        if (busy || !on) ornament(pen, pattern);
        c.restore();
      };
      const both = (draw: (side: 1 | -1) => void) => ([-1, 1] as const).forEach(draw);
      const lift = breath * 4;
      part('#b8322f', 'waves', () => {
        c.moveTo(-70, 178 - lift);
        c.lineTo(70, 178 - lift);
        c.lineTo(150 + breath * 5, 440);
        c.lineTo(-150 + breath * 5, 440);
      });
      both((side) => {
        part(steel, 'bars', () => c.roundRect(side * 42 - 30, 350, 60, 96, 8));
        part(dark, 'studs', () => c.roundRect(side * 46 - 38, 430, 76, 28, 10));
      });
      both((side) => part(steel, 'weave', () => c.roundRect(side * 118 - 25, 220 - lift, 50, 106, 20)));
      both((side) => part(dark, 'scales', () => c.roundRect(side * 120 - 30, 312 - lift, 60, 48, 18)));
      part(blue, 'scales', () => {
        c.moveTo(-66, 296);
        c.lineTo(66, 296);
        c.lineTo(84, 396);
        c.lineTo(-84, 396);
      });
      part(steel, 'studs', () => c.roundRect(-78, 176 - lift, 156, 128, 26), true);
      both((side) => part(blue, 'waves', () => c.ellipse(side * 104, 202 - lift, 52, 42, side * 0.35, 0, 7)));
      // Emblem and helmet: detailed in both
      c.save();
      c.translate(0, -lift);
      c.fillStyle = gold;
      c.beginPath();
      for (let i = 0; i < 16; i++) {
        const [angle, reach] = [(i / 16) * Math.PI * 2, i % 2 ? 24 : 52];
        c.lineTo(Math.sin(angle) * reach, 238 - Math.cos(angle) * reach);
      }
      c.fill();
      for (const [r, color] of [
        [23, '#b8322f'],
        [14, '#f4fbff'],
        [7, '#b8322f'],
      ] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(0, 238, r, 0, 7);
        c.fill();
      }
      part(
        '#b8322f',
        'waves',
        () => {
          c.moveTo(-14, 84);
          c.quadraticCurveTo(-34, 30, 8, 38);
          c.quadraticCurveTo(40, 40, 14, 84);
        },
        true,
      );
      part(steel, 'studs', () => c.roundRect(-52, 74, 104, 112, [50, 50, 24, 24]), true);
      c.fillStyle = gold;
      c.fillRect(-52, 116, 104, 10);
      c.fillRect(-8, 74, 16, 112);
      c.fillStyle = '#12161d';
      c.beginPath();
      c.roundRect(-40, 128, 80, 18, 6);
      c.fill();
      for (const x of [-34, -22, 22, 34]) c.fillRect(x - 3, 154, 6, 20);
      c.fillStyle = '#7fe9ff';
      for (const x of [-20, 20]) {
        c.beginPath();
        c.arc(x, 137, 6, 0, 7);
        c.fill();
      }
      c.restore();
      c.restore();
    },
  },
});
