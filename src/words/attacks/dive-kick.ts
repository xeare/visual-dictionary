import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const tucked: Stance = {
  ...stances.jump,
  feet: [
    [40, 62],
    [10, 50],
  ],
};
const kick: Stance = {
  ...stances.guard,
  hip: 104,
  lean: -0.55,
  feet: [
    [96, 26],
    [8, 66],
  ],
  hands: [
    [-40, 24],
    [44, -10],
  ],
};

export default defineWord({
  name: 'Dive kick',
  summary: 'Slanting drop from above, foot first',
  meaning:
    'From the top of a jump the attacker suddenly shoots down along a straight slanted line with one leg stretched out, hitting with the foot. The sharp change of direction is what surprises.',
  ask: 'Add a dive kick: at the top of the jump, stop, then fly down in a straight line at about 45 degrees with one leg stretched out, much faster than a normal fall.',
  right: ['The path bends sharply at the top', 'Straight line down, leg leading, body behind it'],
  wrong: [
    'A normal round jump with a kick added',
    'Falling straight down (that is a plunging attack)',
    'Stretching the leg only at the end',
  ],
  searches:
    'divekick flying kick kamen rider jump kick air kick diagonal down drop kick martial arts chun li slam foot from air',
  confusedWith: ['plunging-attack', 'attack-lunge', 'leg-sweep'],
  order: 49,
  picture: {
    kind: 'motion',
    background: '#b0522a',
    loop: 2.6,
    still: 0.86,
    frames: [0.15, 0.5, 0.8, 0.92, 1.25],
    draw(pen, time, on) {
      const { c, floor, clamp, mix, ease, arrow } = pen;
      const [ground, size, start, enemy] = [458, 0.9, 110, 590];
      const [leaves, top, dives, hits] = [0.2, 0.62, 0.74, 0.92];
      floor(ground);
      const since = time - hits;
      const peak: [number, number] = [285, 235];
      const strike: [number, number] = [478, 62];
      const spot = (): [number, number] => {
        if (!on) {
          const part = clamp((time - leaves) / (2 * (top - leaves)));
          return [mix(start, 380, part), peak[1] * 4 * part * (1 - part)];
        }
        if (time < dives) {
          const part = clamp((time - leaves) / (top - leaves));
          return [mix(start, peak[0], part), peak[1] * (1 - (1 - part) ** 2)];
        }
        if (time < hits) {
          const part = clamp((time - dives) / (hits - dives));
          return [mix(peak[0], strike[0], part), mix(peak[1], strike[1], part)];
        }
        const part = clamp(since / 0.35);
        return [mix(strike[0], 400, part), mix(strike[1], 0, part) + 60 * part * (1 - part) * 4];
      };
      const home = ease((time - 1.95) / 0.45);
      const [px, high] = spot();
      const x = mix(px, start, home);
      const hit = on && since > 0;
      const shove = hit ? 60 * (1 - (1 - clamp(since / 0.3)) ** 3) * (1 - home) : 0;
      if (on && time > dives && time < 1.9) {
        c.globalAlpha = 1 - clamp((time - 1.5) / 0.4);
        // The way up, the sharp turn, and the straight line down
        arrow(
          [
            [150, 330],
            [190, 215],
            [250, 135],
            [300, 118],
            [
              mix(302, 500, clamp((time - dives) / (hits - dives))),
              mix(120, 296, clamp((time - dives) / (hits - dives))),
            ],
          ],
          13,
        );
        c.globalAlpha = 1;
        if (time > hits - 0.06)
          drawFighter(pen, peak[0] + 30, ground - peak[1] + 25, kick, { size, sword: 0, alpha: 0.32 });
      }
      const target = stanceAt(
        hit
          ? [
              [hits, stances.guard],
              [hits + 0.05, stances.hurt, 'fast'],
              [1.6, stances.hurt],
              [2.1, stances.guard],
            ]
          : [[0, stances.guard]],
        time,
      );
      drawFighter(pen, enemy + shove, ground, target, {
        facing: -1,
        size,
        sword: 0,
        colors: fighterColors.purple,
        hurt: hit && time < 1.8,
      });
      const pose = stanceAt(
        on
          ? [
              [0.05, stances.guard],
              [leaves, stances.crouch],
              [leaves + 0.14, tucked],
              [top, tucked],
              [dives, kick],
              [hits + 0.06, kick],
              [hits + 0.3, stances.crouch],
              [1.7, stances.guard],
            ]
          : [
              [0.05, stances.guard],
              [leaves, stances.crouch],
              [leaves + 0.14, tucked],
              [0.9, tucked],
              [1.04, stances.crouch],
              [1.4, stances.guard],
            ],
        time,
      );
      drawFighter(pen, x, ground - high, pose, { size, sword: 0 });
      if (hit && since < 0.3) drawBurst(pen, 566, 300, 96 * (1 - since * 1.7));
    },
  },
});
