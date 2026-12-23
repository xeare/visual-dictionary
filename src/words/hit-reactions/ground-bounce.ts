import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const raised: Stance = {
  ...stances.jump,
  lean: -0.25,
  hands: [
    [-10, 88],
    [-24, 82],
  ],
};
const smashed: Stance = {
  ...stances.jump,
  lean: 0.6,
  hands: [
    [66, -46],
    [56, -58],
  ],
};
const limp: Stance = {
  ...stances.flying,
  hip: 112,
  lean: -0.35,
  feet: [
    [-44, 22],
    [-14, 10],
  ],
  hands: [
    [-60, -44],
    [-78, -10],
  ],
  turn: 1.35,
};
const [ground, size, impact, floorHit, lands, air] = [465, 0.75, 0.55, 0.68, 1.5, 200];
const [startX, floorX, endX] = [330, 440, 590];

export default defineWord({
  name: 'Ground bounce',
  summary: 'Smashed down, pops back up',
  meaning:
    'The target is smashed down into the floor so hard that it bounces back up into the air, instead of staying down. That leaves time for another hit.',
  ask: 'Add a ground bounce: a downward smash drives the target into the floor, then it pops back up to about one body height. Do not let it stay flat on the floor.',
  right: ['Down fast, up slower', 'Clear impact mark on the floor', 'Rises high enough to be hit again'],
  wrong: [
    'Lying still where it landed (that is a knockdown)',
    'Bouncing many times like a rubber ball',
    'Going up without touching the floor (that is a launch)',
  ],
  searches:
    'spike slam into the floor bounces off the ground smash down meteor basketball dribble pops up again otg combo extend rebound from floor',
  confusedWith: ['launch', 'wall-bounce', 'knockdown', 'bounce', 'juggle', 'flattening'],
  order: 90,
  picture: {
    kind: 'motion',
    background: '#12406b',
    loop: 2.7,
    still: 1.05,
    frames: [0.45, 0.6, 0.7, 1.05, 1.8],
    draw(pen, time, on) {
      const { c, floor, clamp, mix, ease } = pen;
      floor(ground);
      const fade = clamp((time - 2.3) / 0.4);
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      // The hip: jumps with the attacker, straight into the floor, then an arc back up
      const place = (t: number): [x: number, height: number] => {
        if (t < impact) return [startX, air * ease(t / 0.42)];
        const down = clamp((t - impact) / (floorHit - impact));
        if (down < 1 || !on) return [mix(startX, floorX, down), air * (1 - down)];
        const up = clamp((t - floorHit) / (lands - floorHit));
        return [mix(floorX, endX, up), 4 * 215 * up * (1 - up)];
      };
      const [x, height] = place(time);
      if (time > floorHit) {
        c.globalAlpha = 1 - fade;
        for (const [dx, dy] of [
          [-110, 16],
          [-62, 40],
          [0, 48],
          [62, 40],
          [110, 16],
        ] as const)
          pen.limb(
            [
              [floorX, ground + 2],
              [floorX + dx * 0.5 + 8, ground + dy * 0.35],
              [floorX + dx, ground + dy],
            ],
            7,
            '#cfe8ff',
          );
        drawBurst(pen, floorX, ground - 8, 46 + 60 * clamp(1 - (time - floorHit) / 0.18));
        c.globalAlpha = 1;
      }
      const lying: Stance = { ...stances.down, turn: 1.57 };
      if (on && time > floorHit + 0.12) {
        drawFighter(pen, startX, ground - air, stances.jump, { ...purple, alpha: 0.24 * (1 - fade) });
        drawFighter(pen, floorX, ground, lying, { ...purple, alpha: 0.34 * (1 - fade) });
      }
      if (time > impact) {
        c.globalAlpha = 0.85 * (1 - fade);
        const points: [number, number][] = [];
        for (let t = impact; t <= Math.min(time, on ? lands : floorHit); t += 0.01) {
          const [px, ph] = place(t);
          const hip =
            t < floorHit
              ? mix(112, 26, (t - impact) / (floorHit - impact))
              : 26 + 60 * clamp((t - floorHit) / 0.15);
          points.push([px, ground - ph - hip * size]);
        }
        if (points.length > 1) pen.limb(points, 7, '#ffffff');
        c.globalAlpha = 1;
      }
      const target = stanceAt(
        [
          [0, stances.guard],
          [0.3, stances.jump],
          [impact, stances.jump],
          [floorHit, lying],
          ...(on
            ? ([
                [floorHit + 0.16, limp],
                [lands - 0.1, limp],
                [lands, lying],
              ] as [number, Stance][])
            : []),
        ],
        time,
      );
      drawFighter(pen, x, ground - height, target, { ...purple, hurt: time > impact, alpha: 1 - fade });
      if (fade) drawFighter(pen, startX, ground, stances.guard, { ...purple, alpha: fade });
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.4, raised],
          [impact, smashed, 'fast'],
          [impact + 0.35, smashed],
          [impact + 0.7, stances.guard],
        ],
        time,
      );
      const hang = time < impact + 0.12 ? ease(time / 0.42) : 1 - clamp((time - impact - 0.12) / 0.45) ** 2;
      drawFighter(pen, 215, ground - (air + 30) * hang, attacker, { size, sword: 0 });
      const since = time - impact;
      if (since >= 0 && since < 0.18) {
        c.globalAlpha = 1 - since / 0.22;
        drawBurst(pen, 305, 140, 52 + since * 150);
        c.globalAlpha = 1;
      }
    },
  },
});
