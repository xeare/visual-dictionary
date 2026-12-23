import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const grab: Stance = {
  ...stances.guard,
  hip: 98,
  lean: 0.3,
  hands: [
    [74, -10],
    [70, -40],
  ],
};
const lift: Stance = {
  ...stances.guard,
  hip: 110,
  lean: -0.08,
  feet: [
    [36, 0],
    [-38, 0],
  ],
  hands: [
    [44, 74],
    [-34, 78],
  ],
};
const hurl: Stance = {
  ...stances.strike,
  lean: 0.55,
  hands: [
    [82, 14],
    [70, -4],
  ],
};
const held: Stance = {
  ...stances.flying,
  hip: 60,
  lean: 0.1,
  feet: [
    [16, -52],
    [-14, -44],
  ],
  hands: [
    [40, 50],
    [-30, 40],
  ],
  turn: 1.57,
};

export default defineWord({
  name: 'Throw',
  summary: 'Grabs them and hurls them away',
  meaning:
    'The attacker takes hold of the opponent, lifts them and flings or slams them. For that moment the two move as one. In fighting games a throw is the answer to someone who only blocks.',
  ask: 'Add a throw: grab the target, hold it overhead about 300 ms while both move together, then hurl it in an arc onto the floor. Keep the hands attached until the release.',
  right: ['Hands stay on the target until it is let go', 'Weight shows: a lift, a pause, then the fling'],
  wrong: [
    'The target flying off before being touched',
    'Gaps between the hands and the body',
    'A punch that sends them flying (that is a launch)',
  ],
  searches:
    'grab grapple toss wrestling suplex body slam pick up fling judo lift overhead slam command grab blocker hold',
  confusedWith: ['launch', 'guard-break', 'knockdown', 'hook-pull'],
  order: 65,
  picture: {
    kind: 'motion',
    background: '#2f6e35',
    loop: 3.2,
    still: 1.08,
    frames: [0.2, 0.52, 1.05, 1.42, 1.9],
    draw(pen, time, on) {
      const { c, floor, clamp, mix, ease, arrow } = pen;
      const [ground, size, x, enemy] = [468, 0.92, 220, 352];
      const [takes, up, lets, lands] = [0.45, 0.85, 1.2, 1.62];
      floor(ground);
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      const fade = clamp((time - 2.75) / 0.4);
      if (!on) {
        const since = time - takes;
        const pose = stanceAt(
          [
            [0.1, stances.guard],
            [0.32, stances.windUp],
            [takes, stances.strike, 'fast'],
            [1, stances.strike],
            [1.6, stances.guard],
          ],
          time,
        );
        const target = stanceAt(
          [
            [takes, stances.guard],
            [takes + 0.05, stances.hurt, 'fast'],
            [1, stances.hurt],
            [1.6, stances.guard],
          ],
          time,
        );
        drawFighter(pen, enemy, ground, target, { ...purple, hurt: since > 0 && time < 1.2 });
        drawFighter(pen, x, ground, pose, { size, sword: 0 });
        if (since > 0 && since < 0.25) drawBurst(pen, 330, 300, 62 * (1 - since * 1.8));
        return;
      }
      const raise = ease((time - takes) / (up - takes));
      const fly = clamp((time - lets) / (lands - lets));
      // Middle of the held body: in the hands, then along the arc
      const middle: [number, number] =
        time < lets
          ? [mix(enemy, x + 4, raise), mix(ground - 108 * size, 200, raise) - 40 * Math.sin(raise * Math.PI)]
          : [mix(x + 4, 575, fly), mix(200, ground - 26, fly * fly) - 26 * Math.sin(fly * Math.PI)];
      const body = stanceAt(
        [
          [takes, stances.guard],
          [up, held],
          [lets, held],
          [lands - 0.05, { ...held, turn: 2.6 + 4.2 }],
          [lands, { ...stances.down, turn: 1.57 + 6.283 }],
        ],
        time,
      );
      if (time > lets && time < 2.6) {
        c.globalAlpha = (1 - clamp((time - 2.2) / 0.4)) * clamp((time - lets) / 0.2);
        arrow(
          [
            [330, 96],
            [430, 84],
            [530, 128],
            [598, 226],
            [614, 300],
          ],
          14,
        );
        c.globalAlpha = 1;
        drawFighter(pen, x + 4, 200 + held.hip * size, held, { ...purple, alpha: 0.26 * (1 - fade) });
      }
      const thrower = stanceAt(
        [
          [0.1, stances.guard],
          [takes - 0.05, grab],
          [takes + 0.05, grab],
          [up, lift],
          [lets - 0.06, { ...lift, lean: -0.22 }],
          [lets + 0.1, hurl, 'fast'],
          [2.1, hurl],
          [2.7, stances.guard],
        ],
        time,
      );
      drawFighter(pen, middle[0], middle[1] + body.hip * size, body, {
        ...purple,
        hurt: time > takes,
        alpha: 1 - fade,
      });
      if (fade) drawFighter(pen, enemy, ground, stances.guard, { ...purple, alpha: fade });
      drawFighter(pen, x, ground, thrower, { size, sword: 0 });
      const since = time - lands;
      if (since > 0 && since < 0.3) drawBurst(pen, 575, ground - 18, 96 * (1 - since * 1.8));
    },
  },
});
