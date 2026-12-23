import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const raised: Stance = {
  ...stances.jump,
  hands: [
    [18, 66],
    [10, 70],
  ],
  sword: 1.9,
};
const plunge: Stance = {
  ...stances.guard,
  hip: 118,
  lean: 0.3,
  feet: [
    [-16, 66],
    [-40, 58],
  ],
  hands: [
    [30, -50],
    [24, -44],
  ],
  sword: -1.57,
};
const landed: Stance = {
  ...stances.crouch,
  hip: 62,
  lean: 0.5,
  hands: [
    [40, -46],
    [34, -40],
  ],
  sword: -1.2,
};

export default defineWord({
  name: 'Plunging attack',
  summary: 'Drops from above, weapon first',
  meaning:
    'The attacker falls onto the target with the weapon pointed straight down, using the drop itself as the blow. It hangs for an instant at the top, then comes down very fast and lands heavily.',
  ask: 'Add a plunging attack: rise, hang about 100 ms with the weapon turned downward, then drop almost straight down very fast, hit on landing with dust and a short shake.',
  right: ['The weapon points down before the fall begins', 'A tiny pause at the top, then a very fast drop'],
  wrong: [
    'Floating down at jumping speed',
    'Kicking down at a slant (that is a dive kick)',
    'An ordinary swing done in the air',
  ],
  searches:
    'ground pound down stab downward drop attack from above air slam fall attack dark souls ledge stomp jump attack helm breaker down thrust',
  confusedWith: ['dive-kick', 'fall-gravity', 'attack-lunge', 'backstab'],
  order: 47,
  picture: {
    kind: 'motion',
    background: '#5a2a8c',
    loop: 2.8,
    still: 0.86,
    frames: [0.15, 0.5, 0.8, 0.93, 1.3],
    draw(pen, time, on) {
      const { c, floor, clamp, mix, ease, arrow } = pen;
      const [ground, size, target] = [462, 0.86, 520];
      const [leaves, top, falls, lands] = [0.2, 0.62, 0.78, 0.9];
      floor(ground);
      const since = time - lands;
      const home = ease((time - 2.15) / 0.45);
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      const enemy = stanceAt(
        [
          [lands, stances.guard],
          [lands + 0.06, on ? { ...stances.crouch, hip: 50, lean: 0.9 } : stances.hurt, 'fast'],
          [1.7, on ? { ...stances.crouch, hip: 56, lean: 0.8 } : stances.hurt],
          [2.2, stances.guard],
        ],
        time,
      );
      const hurt = since > 0 && time < 1.9;
      if (!on) {
        drawFighter(pen, target, ground, enemy, { ...purple, hurt });
        const pose = stanceAt(
          [
            [0.4, stances.guard],
            [0.7, stances.windUp],
            [lands - 0.08, stances.windUp],
            [lands, stances.strike, 'fast'],
            [1.6, stances.strike],
            [2.1, stances.guard],
          ],
          time,
        );
        drawFighter(pen, target - 215, ground, pose, { size });
        if (hurt && since < 0.25) drawBurst(pen, target - 14, 318, 66 * (1 - since * 1.8));
        return;
      }
      const up = clamp((time - leaves) / (top - leaves));
      const down = clamp((time - falls) / (lands - falls)) ** 2;
      const high =
        250 * (1 - (1 - up) ** 2) * (1 - down) +
        108 * down * (1 - clamp(since / 0.18)) * (time > lands ? 1 : 1);
      const x = mix(mix(170, target - 26, up), target - 120, ease(since / 0.22));
      const at = mix(x, 170, home);
      if (time > falls) {
        // The straight way down
        c.globalAlpha = 1 - clamp(since / 0.6);
        c.fillStyle = '#ffffff55';
        c.fillRect(target - 62, 40, 76, 250 * down);
        c.globalAlpha = 1;
      }
      drawFighter(pen, target, ground, enemy, { ...purple, hurt });
      if (time > top - 0.1 && time < 1.7) {
        drawFighter(pen, target - 26, ground - 250, plunge, { size, alpha: time > falls ? 0.3 : 0 });
        if (time > falls)
          arrow(
            [
              [target + 120, 110],
              [target + 120, 270],
            ],
            15,
          );
      }
      const pose = stanceAt(
        [
          [0.05, stances.guard],
          [leaves, stances.crouch],
          [leaves + 0.12, raised],
          [top - 0.05, raised],
          [falls - 0.04, plunge],
          [lands + 0.03, plunge],
          [lands + 0.16, landed],
          [1.7, landed],
          [2.2, stances.guard],
        ],
        time,
      );
      drawFighter(pen, at, ground - high, pose, { size });
      if (since > 0 && since < 0.7) {
        const puff = clamp(since / 0.6);
        c.fillStyle = `rgba(255, 255, 255, ${0.65 * (1 - puff)})`;
        for (const side of [-1, 1])
          for (let i = 0; i < 4; i++) {
            c.beginPath();
            c.arc(
              target + side * (50 + (40 + i * 34) * puff),
              ground - 10 - i * 7 * puff,
              12 + 14 * puff,
              0,
              7,
            );
            c.fill();
          }
        if (since < 0.3) drawBurst(pen, target - 8, 270, 118 * (1 - since * 1.7), '#fff6d0', 11);
      }
    },
  },
});
