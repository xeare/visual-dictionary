import { defineWord } from '../../dictionary/word';

type Point = [x: number, y: number];

/** The player's screen. Everything around it is what the player cannot see. */
const screen = { x: 178, y: 78, w: 404, h: 364 };
const middle: Point = [380, 260];
const attacks: { fired: number; from: Point }[] = [
  { fired: 0.35, from: [84, 236] },
  { fired: 1.5, from: [676, 176] },
];
const flight = 0.3;

export default defineWord({
  name: 'Damage direction indicator',
  summary: 'Red arc points at the attacker',
  meaning:
    'When something hits you from outside your view, a red arc lights up around the middle of the screen, on the side the shot came from. You know where to look.',
  ask: 'Add a damage direction indicator: a red arc around the screen center pointing toward the attacker, fading over about 1 second. Rotate it as I turn. Do not just flash the screen red.',
  right: ['The arc sits on the side of the attacker', 'It swings around as you turn'],
  wrong: ['The whole screen flashes red and you cannot tell from where', 'The arc points somewhere random'],
  searches:
    'red arc who shot me where am I being hit from which direction damage red curve around crosshair pointing behind screen edge fps',
  confusedWith: ['hitmarker', 'hit-flash', 'directional-flinch', 'objective-marker', 'off-screen-indicator'],
  order: 70,
  picture: {
    kind: 'motion',
    background: '#27408f',
    loop: 2.8,
    still: 0.78,
    frames: [0.2, 0.52, 0.78, 1.68, 1.95],
    draw({ c, limb, clamp }, time, on) {
      const hit = attacks.findLast(({ fired }) => time >= fired + flight);
      const since = hit ? time - hit.fired - flight : 9;
      const view = () => {
        c.beginPath();
        c.roundRect(screen.x, screen.y, screen.w, screen.h, 20);
      };
      // The room, dark where the player cannot see
      c.fillStyle = '#14235a';
      c.fillRect(-900, -400, 3000, 1400);
      c.save();
      view();
      c.clip();
      c.fillStyle = '#4a78d8';
      c.fillRect(0, 0, 760, 330);
      c.fillStyle = '#2c4fa0';
      c.fillRect(0, 330, 760, 300);
      c.fillStyle = '#3a63bd';
      c.fillRect(330, 180, 100, 150);
      if (since < 0.5) {
        const edge = c.createRadialGradient(...middle, 130, ...middle, 290);
        const strength = Math.round(clamp(1 - since / 0.5) * 220)
          .toString(16)
          .padStart(2, '0');
        edge.addColorStop(0, '#ff2a2a00');
        edge.addColorStop(1, `#ff2a2a${strength}`);
        c.fillStyle = edge;
        c.fillRect(0, 0, 760, 520);
      }
      c.restore();
      view();
      c.strokeStyle = '#e8eefc';
      c.lineWidth = 10;
      c.stroke();
      // My own gun and crosshair
      c.fillStyle = '#ffc93c';
      c.beginPath();
      c.moveTo(362, 376);
      c.lineTo(398, 376);
      c.lineTo(416, 437);
      c.lineTo(344, 437);
      c.fill();
      for (let i = 0; i < 4; i++) {
        const [ax, ay] = [Math.cos((i * Math.PI) / 2), Math.sin((i * Math.PI) / 2)];
        const at = (reach: number): Point => [middle[0] + ax * reach, middle[1] + ay * reach];
        limb([at(12), at(28)], 6, '#ffffff');
      }
      // The two flying robots that shoot
      for (const { fired, from } of attacks) {
        const [x, y] = from;
        const toward = x < middle[0] ? 1 : -1;
        const kick = clamp(1 - Math.abs(time - fired - 0.05) / 0.15);
        c.save();
        c.translate(x - toward * kick * 14, y);
        c.scale(toward * 1.25, 1.25);
        const part = (color: string, left: number, top: number, w: number, h: number, r: number) => {
          c.fillStyle = color;
          c.beginPath();
          c.roundRect(left, top, w, h, r);
          c.fill();
        };
        part('#7d2a20', -52, -68, 104, 10, 5);
        part('#7d2a20', -5, -64, 10, 24, 0);
        part('#7d2a20', 24, 8, 44, 18, 6);
        part('#ff7a3c', -46, -42, 92, 78, 26);
        part('#2a1f3d', 2, -24, 36, 30, 12);
        part('#ffe27a', 16, -18, 14, 18, 7);
        c.restore();
        const part01 = (time - fired) / flight;
        if (part01 > 0 && part01 < 1) {
          const [sx, sy] = [x + toward * 90, y + 20];
          const angle = Math.atan2(middle[1] - sy, middle[0] - sx);
          const [bx, by] = [sx + (middle[0] - sx) * part01, sy + (middle[1] - sy) * part01];
          limb(
            [
              [bx - Math.cos(angle) * 38, by - Math.sin(angle) * 38],
              [bx, by],
            ],
            18,
            '#ffe27a',
          );
        }
      }
      if (!on || !hit || since > 1) return;
      const angle = Math.atan2(hit.from[1] - middle[1], hit.from[0] - middle[0]);
      c.save();
      c.globalAlpha = 1 - clamp((since - 0.65) / 0.35);
      c.translate(...middle);
      c.rotate(angle);
      c.scale(1 + 0.2 * clamp(1 - since / 0.08), 1 + 0.2 * clamp(1 - since / 0.08));
      for (const [grow, color] of [
        [7, '#ffffff'],
        [0, '#ff1f2e'],
      ] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(0, 0, 126 + grow, -0.95 - grow / 126, 0.95 + grow / 126);
        c.arc(0, 0, 98 - grow, 0.95 + grow / 98, -0.95 - grow / 98, true);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(124 + grow, -20 - grow);
        c.lineTo(150 + grow * 1.5, 0);
        c.lineTo(124 + grow, 20 + grow);
        c.fill();
      }
      c.restore();
    },
  },
});
