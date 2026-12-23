import { defineWord } from '../../dictionary/word';
import {
  drawBurst,
  drawFighter,
  fighterColors,
  fighterPoints,
  stanceAt,
  stances,
  type Stance,
} from '../../pictures/fight';

const cast: Stance = {
  ...stances.strike,
  hands: [
    [86, -6],
    [-40, -44],
  ],
};
const haul: Stance = {
  ...stances.windUp,
  hip: 92,
  lean: -0.42,
  feet: [
    [54, 0],
    [-50, 0],
  ],
  hands: [
    [18, -34],
    [40, -34],
  ],
};
const dragged: Stance = {
  ...stances.guard,
  hip: 100,
  lean: 0.75,
  feet: [
    [-48, 20],
    [-74, 6],
  ],
  hands: [
    [48, -64],
    [20, -76],
  ],
};

export default defineWord({
  name: 'Hook pull',
  summary: 'Chain yanks the target to you',
  meaning:
    'The attacker throws a hook or chain that catches a distant enemy, then jerks them in to close range, where they arrive off balance and open to a follow-up hit.',
  ask: 'Add a hook pull: throw a chain that catches a distant target, pause for a beat as it goes tight, then yank the target to arm’s length in about 200 ms, leaving it briefly stunned.',
  right: ['The chain goes tight before anything moves', 'The target leans toward the puller, feet dragging'],
  wrong: [
    'The target sliding over with nothing pulling it',
    'The attacker flying to the target instead',
    'Swinging on the rope (that is a grapple swing)',
  ],
  searches:
    'get over here scorpion chain harpoon hook grab pull in reel yank roadhog blitzcrank spear tether drag enemy toward',
  confusedWith: ['grapple-swing', 'throw', 'target-magnetism'],
  order: 67,
  picture: {
    kind: 'motion',
    background: '#7a5a0c',
    loop: 3.2,
    still: 1.16,
    frames: [0.25, 0.66, 0.95, 1.18, 1.6],
    draw(pen, time, on) {
      const { c, floor, clamp, mix, ease, arrow } = pen;
      const [ground, size, x, far, near] = [440, 0.95, 130, 620, 262];
      const [throws, catches, pulls, arrives] = [0.5, 0.75, 1.02, 1.26];
      floor(ground);
      const home = ease((time - 2.6) / 0.5);
      const pulled = on ? clamp((time - pulls) / (arrives - pulls)) ** 1.6 : 0;
      const enemy = mix(mix(far, near, pulled), far, on ? home : 0);
      const caught = on && time > catches;
      const target = stanceAt(
        on
          ? [
              [catches, stances.guard],
              [catches + 0.05, stances.hurt, 'fast'],
              [pulls, stances.hurt],
              [pulls + 0.08, dragged, 'fast'],
              [arrives, dragged],
              [arrives + 0.15, stances.stagger],
              [2.5, stances.stagger],
              [3, stances.guard],
            ]
          : [[0, stances.guard]],
        time,
      );
      const pose = stanceAt(
        [
          [0.1, stances.guard],
          [0.4, stances.windUp],
          [throws, cast, 'fast'],
          [on ? pulls - 0.04 : 1.1, cast],
          [on ? pulls + 0.1 : 1.5, on ? haul : stances.guard, on ? 'fast' : undefined],
          [2.4, on ? haul : stances.guard],
          [2.9, stances.guard],
        ],
        time,
      );
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      if (on && time > pulls + 0.05 && time < 2.6) {
        const alpha = 1 - clamp((time - 2.2) / 0.4);
        drawFighter(pen, far, ground, stances.hurt, { ...purple, alpha: 0.26 * alpha });
        c.globalAlpha = alpha;
        arrow(
          [
            [600, 484],
            [340, 484],
          ],
          13,
        );
        c.globalAlpha = 1;
      }
      drawFighter(pen, enemy, ground, target, { ...purple, hurt: caught && time < 2.7 });
      const { hand } = fighterPoints(x, ground, pose, { size });
      const out = clamp((time - throws) / (catches - throws));
      const back = on ? 0 : clamp((time - 0.8) / 0.3);
      // Without a catch, the hook drops short and comes back.
      const reach = on ? out : Math.min(out, 0.62) * (1 - back);
      if (time > throws && reach > 0.02 && (!on || time < arrives + 0.05)) {
        const chest = fighterPoints(enemy, ground, target, { ...purple }).chest;
        const end: [number, number] = caught
          ? chest
          : [mix(hand[0], far - 24, reach), mix(hand[1], 292, reach)];
        const slack = caught ? 0 : 26 * Math.sin(out * Math.PI);
        const links = Math.max(2, Math.round(Math.hypot(end[0] - hand[0], end[1] - hand[1]) / 21));
        c.strokeStyle = '#f1ead8';
        c.lineWidth = 6;
        for (let i = 0; i < links; i++) {
          const part = (i + 0.5) / links;
          c.beginPath();
          c.ellipse(
            mix(hand[0], end[0], part),
            mix(hand[1], end[1], part) + slack * Math.sin(part * Math.PI),
            11,
            i % 2 ? 7 : 2.5,
            Math.atan2(end[1] - hand[1], end[0] - hand[0]),
            0,
            7,
          );
          c.stroke();
        }
        c.lineWidth = 11;
        c.beginPath();
        c.arc(end[0] - 4, end[1], 17, -1.4, 2.2);
        c.stroke();
      }
      drawFighter(pen, x, ground, pose, { size, sword: 0 });
      const since = time - catches;
      if (on && since > 0 && since < 0.22) drawBurst(pen, 598, 285, 58 * (1 - since * 2));
    },
  },
});
