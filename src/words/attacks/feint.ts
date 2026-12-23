import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const high: Stance = {
  ...stances.windUp,
  lean: -0.1,
  hands: [
    [-6, 84],
    [40, -20],
  ],
  sword: 2,
};
const overhead: Stance = {
  ...stances.strike,
  hip: 100,
  lean: 0.2,
  hands: [
    [70, 48],
    [-40, -44],
  ],
  sword: 0.2,
};
const low: Stance = {
  ...stances.strike,
  hip: 74,
  lean: 0.5,
  feet: [
    [84, 0],
    [-70, 0],
  ],
  hands: [
    [84, -26],
    [-50, 10],
  ],
  sword: -0.04,
};
// Shield arm thrown up over the head
const covered: Stance = {
  ...stances.block,
  hands: [
    [40, 58],
    [28, 40],
  ],
  sword: 2.5,
};

export default defineWord({
  name: 'Feint',
  summary: 'Fake one attack, land another',
  meaning:
    'The attacker starts one attack, just long enough for the opponent to defend against it, then stops and strikes somewhere else. The guard goes the wrong way, so the real blow lands.',
  ask: 'Add a feint: begin a high attack, cancel it before it lands once the opponent raises its guard, then strike low into the opening. The fake start must look identical to the real one.',
  right: ['The guard goes up before the real attack comes', 'The real blow lands where the guard is not'],
  wrong: [
    'The fake looks different, so nobody would fall for it',
    'Both attacks landing (that is a combo chain)',
  ],
  searches:
    'fake out fakeout bait trick attack mixup high low mind games cancel pretend swing deceive guard wrong way for honor',
  confusedWith: ['animation-canceling', 'telegraphing', 'combo-chain'],
  order: 72,
  picture: {
    kind: 'motion',
    background: '#4b6b2f',
    loop: 3,
    still: 1.24,
    frames: [0.15, 0.6, 0.95, 1.2, 1.8],
    draw(pen, time, on) {
      const { c, floor, clamp, arrow } = pen;
      const [ground, size, x, enemy] = [450, 1, 215, 470];
      const hit = on ? 1.16 : 0.92;
      floor(ground);
      const since = time - hit;
      const target = stanceAt(
        on
          ? [
              [0.45, stances.guard],
              [0.75, covered],
              [hit, covered],
              [hit + 0.06, { ...stances.stagger, hands: covered.hands, sword: 2.3 }, 'fast'],
              [2, stances.stagger],
              [2.6, stances.guard],
            ]
          : [
              [0.45, stances.guard],
              [0.75, covered],
              [1.7, covered],
              [2.3, stances.guard],
            ],
        time,
      );
      drawFighter(
        pen,
        enemy + (since > 0 ? 12 * clamp(since / 0.15) * (1 - clamp((time - 2) / 0.6)) : 0),
        ground,
        target,
        {
          facing: -1,
          size,
          sword: 110,
          colors: fighterColors.purple,
          hurt: on && since > 0 && time < 2.3,
        },
      );
      if (on && time > 0.9 && time < 2.4) {
        // The attack that never came, and the one that did
        const alpha = 1 - clamp((time - 2) / 0.4);
        drawFighter(pen, x, ground, high, { size, alpha: 0.35 * alpha });
        c.globalAlpha = 0.45 * alpha;
        c.setLineDash([16, 18]);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 10;
        c.beginPath();
        c.arc(x + 40, 270, 190, -1.45, -0.35);
        c.stroke();
        c.setLineDash([]);
        c.globalAlpha = alpha;
        if (since > 0)
          arrow(
            [
              [x + 50, 484],
              [x + 215, 484],
            ],
            12,
          );
        c.globalAlpha = 1;
      }
      const pose = stanceAt(
        on
          ? [
              [0.1, stances.guard],
              [0.5, high],
              [0.8, high],
              [1.06, { ...stances.windUp, hip: 78 }],
              [hit, low, 'fast'],
              [2, low],
              [2.6, stances.guard],
            ]
          : [
              [0.1, stances.guard],
              [0.5, high],
              [0.8, high],
              [hit, overhead, 'fast'],
              [1.6, overhead],
              [2.2, stances.guard],
            ],
        time,
      );
      drawFighter(pen, x, ground, pose, { size });
      if (since > 0 && since < 0.3) {
        if (on) drawBurst(pen, 440, 328, 96 * (1 - since * 1.7));
        else drawBurst(pen, 425, 205, 42 * (1 - since * 2), '#cfe0b8', 7);
      }
    },
  },
});
