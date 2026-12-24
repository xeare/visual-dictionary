import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

export default defineWord({
  name: 'Parry',
  summary: 'Knocks the attack aside',
  meaning:
    'A defense timed exactly to the incoming blow. The defender bats the weapon away with a bright spark, and it is the attacker who is thrown off balance and left open. Also called a deflect.',
  ask: 'Add a parry: guarding within about 0.1 to 0.2 seconds of impact knocks the weapon away with a bright spark and leaves the attacker reeling. Do not push the defender back.',
  right: ['The attacker reels, the defender stands firm', 'A bright spark where the blades meet'],
  wrong: [
    'The defender slides back and the attacker carries on (that is a plain block)',
    'The defender ends up open (that is a guard break)',
  ],
  searches:
    'deflect perfect block counter riposte clash sparks sword bounce off timing sekiro reflect knocked away blocking feels boring just defend',
  confusedWith: ['guard-break', 'hit-stop', 'disarm', 'quick-time-event'],
  order: 80,
  picture: {
    kind: 'motion',
    background: '#155f8f',
    loop: 3,
    still: 0.9,
    frames: [0.45, 0.76, 0.84, 1.05, 1.7],
    draw(pen, time, on) {
      const { c, floor, ease, clamp } = pen;
      const ground = 450;
      const lands = 0.74;
      floor(ground);
      const reeling: Stance = {
        ...stances.hurt,
        hip: 100,
        lean: -0.55,
        feet: [
          [50, 26],
          [-40, 0],
        ],
        hands: [
          [-34, 72],
          [40, 56],
        ],
        sword: 2.45,
      };
      const flick: Stance = {
        ...stances.strike,
        hip: 104,
        lean: 0.12,
        feet: [
          [48, 0],
          [-48, 0],
        ],
        hands: [
          [66, 44],
          [-30, -52],
        ],
        sword: 1.05,
      };
      const attack = stanceAt(
        [
          [0.05, stances.guard],
          [0.42, stances.windUp],
          [0.64, stances.windUp],
          [lands, stances.strike, 'fast'],
          ...((on
            ? [
                [lands + 0.12, reeling, 'fast'],
                [1.3, { ...reeling, feet: [[44, 0], reeling.feet[1]] }],
                [1.9, stances.stagger],
              ]
            : [[1.9, stances.strike]]) as Parameters<typeof stanceAt>[0]),
          [2.6, stances.guard],
        ],
        time,
      );
      const defend = stanceAt(
        on
          ? [
              [0.6, stances.guard],
              [lands, { ...stances.block, sword: 1.3 }, 'fast'],
              [lands + 0.09, flick, 'fast'],
              [1.9, flick],
              [2.5, stances.guard],
            ]
          : [
              [0.4, stances.guard],
              [0.6, stances.block],
              [lands, stances.block],
              [lands + 0.05, { ...stances.block, lean: -0.32 }, 'fast'],
              [1.9, stances.block],
              [2.5, stances.guard],
            ],
        time,
      );
      const since = time - lands;
      const slide = since > 0 ? (1 - (1 - clamp(since / 0.5)) ** 3) * (1 - ease((time - 2.1) / 0.7)) : 0;
      const yellow = 250 - (on ? 78 * slide : 0);
      const purple = 540 + (on ? 0 : 78 * slide);
      // Scuffs under whoever is pushed back
      if (slide > 0.2 && time < 1.9) {
        c.fillStyle = '#ffffff88';
        const [from, to] = on ? [yellow + 58, 312] : [482, purple - 40];
        c.fillRect(from, ground + 10, to - from, 8);
        c.fillRect(from + (on ? -76 : 66), ground + 26, to - from, 8);
      }
      drawFighter(pen, purple, ground, defend, { facing: -1, size: 1.05, colors: fighterColors.purple });
      drawFighter(pen, yellow, ground, attack, { size: 1.05, hurt: on && since > 0.03 && time < 2.1 });
      const [sx, sy] = [456, 236];
      if (since > 0 && !on && since < 0.16) drawBurst(pen, sx + 20, sy + 40, 46 * (1 - since * 2));
      if (since > 0 && on && since < 0.5) {
        const fade = 1 - since / 0.5;
        c.strokeStyle = `rgba(255, 240, 160, ${fade})`;
        c.lineWidth = 12 * fade;
        c.beginPath();
        c.arc(sx, sy, 60 + 260 * since, 0, 7);
        c.stroke();
        c.lineCap = 'round';
        c.strokeStyle = '#ffd35a';
        for (let i = 0; i < 12; i++) {
          const angle = (i / 12) * Math.PI * 2 + 0.3;
          const near = 60 + 330 * since * (0.7 + 0.3 * Math.cos(i * 5));
          c.lineWidth = 8 * fade;
          c.beginPath();
          c.moveTo(sx + Math.cos(angle) * near, sy + Math.sin(angle) * near);
          c.lineTo(sx + Math.cos(angle) * (near + 40 * fade), sy + Math.sin(angle) * (near + 40 * fade));
          c.stroke();
        }
        if (since < 0.28) drawBurst(pen, sx, sy, 92 * (1 - since * 1.8), '#ffffff', 11);
      }
    },
  },
});
