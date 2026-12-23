import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const upswing: Stance = {
  ...stances.strike,
  hip: 104,
  lean: 0.05,
  hands: [
    [66, 40],
    [-44, -50],
  ],
  sword: 0.8,
};
const drawnBack: Stance = {
  ...stances.windUp,
  hip: 86,
  hands: [
    [-50, -60],
    [40, -20],
  ],
  sword: 3.6,
};
const emptyHanded: Stance = {
  ...stances.hurt,
  hands: [
    [40, 70],
    [44, 20],
  ],
};

export default defineWord({
  name: 'Disarm',
  summary: 'Weapon knocked out of the hand',
  meaning:
    'A hit sends the opponent’s weapon spinning through the air until it clatters down or sticks in the ground out of reach. The owner is left with empty hands and must fight without it or fetch it.',
  ask: 'Add a disarm: on the hit, detach the target’s weapon and send it spinning in a high arc to stick in the ground a few steps away, while the target recoils and looks empty-handed.',
  right: ['The weapon spins away in a clear arc', 'The hands stay empty afterward'],
  wrong: ['The weapon vanishing', 'The blow knocked aside but the weapon kept (that is a parry)'],
  searches:
    'weapon flies away drop sword knocked out of hands lose weapon unarmed duel fencing spinning sword stuck in ground expelliarmus',
  confusedWith: ['parry', 'guard-break', 'shell-ejection', 'armor-break'],
  order: 105,
  picture: {
    kind: 'motion',
    background: '#7d5a5a',
    loop: 3.2,
    still: 0.98,
    frames: [0.3, 0.56, 0.8, 1.05, 1.7],
    draw(pen, time, on) {
      const { c, floor, clamp, mix } = pen;
      const [ground, size, hit, sticks, enemy] = [455, 0.95, 0.5, 1.3, 440];
      floor(ground);
      const since = time - hit;
      const fade = clamp((time - 2.75) / 0.35);
      const target = stanceAt(
        [
          [hit, stances.guard],
          [hit + 0.06, on ? emptyHanded : stances.hurt, 'fast'],
          [1.3, on ? emptyHanded : stances.hurt],
          [
            1.8,
            on
              ? {
                  ...stances.guard,
                  hands: [
                    [56, -50],
                    [48, -40],
                  ],
                }
              : stances.guard,
          ],
        ],
        time,
      );
      const options = { facing: -1, size, colors: fighterColors.purple, swordColor: '#ffe9a8' } as const;
      const shove =
        24 * (since > 0 ? 1 - (1 - clamp(since / 0.2)) ** 3 : 0) * (1 - clamp((time - 1.6) / 0.6));
      drawFighter(pen, enemy + shove, ground, target, {
        ...options,
        sword: on && since > 0 && fade < 1 ? 0 : 130,
        hurt: since > 0 && time < 1.5,
      });
      const blade = (part: number, alpha: number) => {
        const x = mix(392, 660, part);
        const y = mix(285, ground - 96, part) - 215 * 4 * part * (1 - part);
        c.save();
        c.globalAlpha = alpha;
        c.translate(x, y);
        c.rotate(mix(-2.2, Math.PI * 4.5 + 0.12, part));
        c.fillStyle = '#ffe9a8';
        c.beginPath();
        c.roundRect(-46, -7, 150, 14, 7);
        c.fill();
        c.fillStyle = '#4a2a18';
        c.beginPath();
        c.roundRect(-72, -6, 36, 12, 5);
        c.fill();
        c.fillRect(-42, -20, 9, 40);
        c.restore();
        c.globalAlpha = 1;
      };
      if (on && since > 0) {
        const part = clamp(since / (sticks - hit));
        const seen = 1 - fade;
        if (time < 2.4)
          for (const ghost of [0.22, 0.45, 0.7])
            if (part > ghost + 0.05) blade(ghost, 0.24 * (1 - clamp((time - 1.9) / 0.5)));
        const wobble = part >= 1 ? Math.sin((time - sticks) * 40) * 0.06 * Math.exp(-(time - sticks) * 7) : 0;
        c.save();
        c.translate(660, ground);
        c.rotate(wobble);
        c.translate(-660, -ground);
        blade(part, seen);
        c.restore();
      }
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.36, drawnBack],
          [hit - 0.06, drawnBack],
          [hit + 0.03, upswing, 'fast'],
          [1.4, upswing],
          [2, stances.guard],
        ],
        time,
      );
      drawFighter(pen, 190, ground, attacker, { size });
      if (since > 0 && since < 0.24) drawBurst(pen, 375, 255, 78 * (1 - since * 2));
    },
  },
});
