import { defineWord } from '../../dictionary/word';
import {
  drawBurst,
  drawFighter,
  fighterColors,
  fighterPoints,
  scatter,
  stanceAt,
  stances,
  type Stance,
} from '../../pictures/fight';

export default defineWord({
  name: 'Guard break',
  summary: 'Shield knocked wide, defender open',
  meaning:
    'Too many blocked hits, or one special blow, smash the defense aside. The shield or arms fly wide and the defender reels with nothing covering them. Also called guard crush.',
  ask: 'Add a guard break: when the guard gives out, knock the shield arm wide with a burst of shards and leave the defender reeling, open for about 1 second. Do not just stop blocking.',
  right: ['The shield flies wide and the chest is open', 'A burst nobody can miss'],
  wrong: [
    'The guard stops working with no visible sign',
    'The attacker is the one left open (that is a parry)',
  ],
  searches:
    'guard crush shield broken block break posture break stance break turtle blocking forever opening stunned knock shield away smash through defense',
  confusedWith: ['parry', 'recovery', 'backstab', 'throw', 'armor-break', 'disarm'],
  order: 85,
  picture: {
    kind: 'motion',
    background: '#7c1746',
    loop: 3.4,
    still: 1.47,
    frames: [0.57, 1.05, 1.27, 1.47, 2.2],
    draw(pen, time, on) {
      const { c, floor, ease, clamp } = pen;
      const [ground, size] = [450, 1.05];
      const [first, second] = [0.55, 1.25];
      floor(ground);
      const braced: Stance = {
        ...stances.block,
        hands: [
          [56, -14],
          [48, -30],
        ],
      };
      const jolted: Stance = { ...braced, lean: -0.24 };
      const open: Stance = {
        ...stances.hurt,
        hip: 98,
        lean: -0.5,
        feet: [
          [54, 14],
          [-44, 0],
        ],
        hands: [
          [-62, 40],
          [-14, 86],
        ],
      };
      const attack = stanceAt(
        [
          [0.05, stances.guard],
          [0.35, stances.windUp],
          [first - 0.09, stances.windUp],
          [first, stances.strike, 'fast'],
          [first + 0.15, stances.strike],
          [0.95, { ...stances.windUp, lean: -0.4 }],
          [second - 0.09, { ...stances.windUp, lean: -0.44 }],
          [second, stances.strike, 'fast'],
          [2.3, stances.strike],
          [2.9, stances.guard],
        ],
        time,
      );
      const defend = stanceAt(
        [
          [first, braced],
          [first + 0.05, jolted, 'fast'],
          [first + 0.35, braced],
          [second, braced],
          ...((on
            ? [
                [second + 0.13, open, 'fast'],
                [1.7, { ...open, lean: -0.36, feet: [[46, 0], open.feet[1]] }],
                [2.4, { ...open, lean: -0.3, feet: [[46, 0], open.feet[1]] }],
              ]
            : [
                [second + 0.05, jolted, 'fast'],
                [second + 0.35, braced],
              ]) as Parameters<typeof stanceAt>[0]),
          [3, braced],
        ],
        time,
      );
      const push = (hit: number, far: number) =>
        time > hit ? far * (1 - (1 - clamp((time - hit) / 0.35)) ** 3) : 0;
      const x = 505 + (push(first, 16) + push(second, on ? 58 : 16)) * (1 - ease((time - 2.4) / 0.6));
      drawFighter(pen, x, ground, defend, {
        facing: -1,
        size,
        sword: 0,
        colors: fighterColors.purple,
        hurt: on && time > second && time < 2.6,
      });
      // The shield, held in front until it is knocked out of the hand and lands behind
      const { hand } = fighterPoints(x, ground, defend, { facing: -1, size });
      const air = on ? clamp((time - second) / 0.82) : 0;
      const returned = time > 3;
      const flying = air > 0 && !returned;
      const flight = air * 0.82;
      const holding = fighterPoints(x, ground, braced, { facing: -1, size }).hand;
      c.save();
      c.globalAlpha =
        on && time > second ? (returned ? ease((time - 3) / 0.3) : 1 - ease((time - 2.75) / 0.25)) : 1;
      if (flying) {
        c.translate(447 + 212 * air, 285 - 1131 * flight + 1600 * flight * flight);
        c.rotate(air * Math.PI * 2.5);
      } else {
        const at = returned ? holding : hand;
        c.translate(at[0] - 8, at[1]);
      }
      c.fillStyle = '#2c4a63';
      c.beginPath();
      c.ellipse(5, 0, 24, 82, 0, 0, 7);
      c.fill();
      c.fillStyle = '#6fc3ee';
      c.beginPath();
      c.ellipse(-3, 0, 20, 78, 0, 0, 7);
      c.fill();
      c.fillStyle = '#e8f6ff';
      c.beginPath();
      c.ellipse(-12, 0, 9, 18, 0, 0, 7);
      c.fill();
      c.restore();
      drawFighter(pen, 205, ground, attack, { size, sword: 140 });
      for (const hit of [first, second]) {
        const since = time - hit;
        if (since > 0 && since < 0.16 && !(on && hit === second))
          drawBurst(pen, 446, 285, 46 * (1 - since * 2));
      }
      const since = time - second;
      if (on && since > 0 && since < 0.8) {
        if (since < 0.3) drawBurst(pen, 452, 270, 138 * (1 - since * 1.7), '#fff6d0', 12);
        c.fillStyle = '#9fdcff';
        for (let i = 0; i < 16; i++) {
          const angle = scatter(i) * Math.PI * 2;
          const far = (90 + 420 * since) * (0.45 + 0.55 * scatter(i + 20));
          c.save();
          c.globalAlpha = 1 - since / 0.8;
          c.translate(452 + Math.cos(angle) * far, 262 + Math.sin(angle) * far * 0.8 + 300 * since * since);
          c.rotate(angle + since * 9);
          c.beginPath();
          c.moveTo(-16, 9);
          c.lineTo(18, 0);
          c.lineTo(-8, -13);
          c.fill();
          c.restore();
        }
      }
    },
  },
});
