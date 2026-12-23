import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';
import type { Pen } from '../../pictures/picture';

const braced: Stance = {
  ...stances.block,
  hip: 88,
  lean: 0.28,
  feet: [
    [46, 0],
    [-62, 0],
  ],
  hands: [
    [44, -26],
    [36, -34],
  ],
};
const jolted: Stance = { ...braced, hip: 82, lean: 0.12 };
const size = 1.05;

function drawDefender(pen: Pen, x: number, ground: number, stance: Stance, alpha = 1) {
  drawFighter(pen, x, ground, stance, {
    facing: -1,
    size,
    colors: fighterColors.purple,
    sword: 0,
    alpha,
  });
  // The shield, held out in front
  const { c } = pen;
  const hand = Math.sin(stance.lean) * 74 + stance.hands[0][0] + 16;
  c.save();
  c.globalAlpha = alpha;
  c.translate(x - hand * size, ground - 128);
  c.rotate(-stance.lean * 0.3);
  c.fillStyle = '#f2f5ee';
  c.beginPath();
  c.roundRect(-15, -86, 30, 172, 15);
  c.fill();
  c.fillStyle = '#7d8a94';
  c.beginPath();
  c.roundRect(-25, -22, 16, 44, 8);
  c.fill();
  c.restore();
}

export default defineWord({
  name: 'Block pushback',
  summary: 'Guard holds, feet slide back',
  meaning:
    'The defender blocks the blow and is not hurt, but the force still pushes it back over the ground, guard up. The short time it is stuck blocking is called blockstun.',
  ask: 'Add block pushback: when a blow is blocked, keep the guard up and slide the defender back about half to one body width, slowing to a stop. Do not play a hurt pose.',
  right: ['Guard stays up the whole time', 'Feet skid, body stays braced', 'Heavier blows push farther'],
  wrong: [
    'Blocking a giant blow without moving at all',
    'Arms thrown open, guard gone',
    'Bent over in pain (that is knockback)',
  ],
  searches:
    'blockstun block stun guard shield slides back skid defend pushed while blocking heavy blow absorbed feet dragging blocking feels weak',
  confusedWith: ['knockback', 'hit-reaction', 'hitstun'],
  order: 100,
  picture: {
    kind: 'motion',
    background: '#66661a',
    loop: 2.6,
    still: 0.98,
    frames: [0.4, 0.61, 0.72, 0.98, 1.6],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      const [ground, impact, from, far] = [450, 0.6, 400, 185];
      floor(ground);
      const x = from + (on ? far * (1 - (1 - clamp((time - impact) / 0.5)) ** 3) : 0);
      const fade = clamp((time - 2.2) / 0.4);
      const stance = stanceAt(
        [
          [impact, braced],
          [impact + 0.05, jolted, 'fast'],
          [impact + 0.5, jolted],
          [impact + 0.8, braced],
        ],
        time,
      );
      if (x > from + 10) {
        c.globalAlpha = 0.8 * (1 - fade);
        for (const [foot, y] of [
          [46, 8],
          [-62, 20],
        ] as const)
          pen.limb(
            [
              [from - foot * size, ground + y],
              [x - foot * size, ground + y],
            ],
            8,
            '#fbf6c8',
          );
        c.globalAlpha = 1;
        for (const [part, alpha] of [
          [0, 0.22],
          [0.5, 0.3],
        ] as const)
          if (x > from + far * part + 60)
            drawDefender(pen, from + far * part, ground, part ? jolted : braced, alpha * (1 - fade));
      }
      drawDefender(pen, x, ground, stance, 1 - fade);
      if (fade) drawDefender(pen, from, ground, braced, fade);
      const moving = clamp((impact + 0.7 - time) / 0.5);
      if (on && time > impact + 0.05 && moving) {
        c.fillStyle = '#fbf6c8';
        c.globalAlpha = 0.75 * moving;
        for (const [dx, dy, r] of [
          [92, -8, 18],
          [118, -22, 13],
          [136, -8, 9],
        ] as const) {
          c.beginPath();
          c.arc(x + dx, ground + dy, r, 0, 7);
          c.fill();
        }
        c.globalAlpha = 1;
      }
      const swung: Stance = { ...stances.strike, sword: -0.05 };
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.42, stances.windUp],
          [impact, swung, 'fast'],
          [impact + 0.5, swung],
          [impact + 1.1, stances.guard],
        ],
        time,
      );
      drawFighter(pen, 95, ground, attacker, { size, sword: 110 });
      const since = time - impact;
      if (since >= 0 && since < 0.22) {
        c.globalAlpha = 1 - since / 0.28;
        drawBurst(pen, 318, 305, 56 + since * 150, '#ffffff', 11);
        c.globalAlpha = 1;
      }
    },
  },
});
