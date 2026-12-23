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

const limp: Stance = {
  ...stances.guard,
  hip: 100,
  lean: 0.1,
  feet: [
    [34, 0],
    [-32, 0],
  ],
  hands: [
    [14, -84],
    [-8, -86],
  ],
};

export default defineWord({
  name: 'Dizzy',
  summary: 'Sways dazed, stars circling overhead',
  meaning:
    'After too many hits the target cannot act for a few seconds. It stays on its feet, arms hanging, swaying in circles with stars or birds going around its head: a clear, funny invitation for a free hit.',
  ask: 'Add a dizzy state: for 2 to 3 seconds it sways slowly on the spot with limp arms while small stars circle its head, passing in front and behind. It cannot act until they vanish.',
  right: ['Stars go around the head, in front and behind', 'Loose, slow swaying with the feet in place'],
  wrong: ['Standing normally with stars added', 'Short jolts at every hit (that is hitstun)', 'Falling over'],
  searches:
    'stunned stun stars birds around head dazed knocked silly concussed cartoon wobble woozy seeing stars punch drunk street fighter confused',
  confusedWith: ['hitstun', 'crumple', 'hit-reaction', 'spin-out'],
  order: 32,
  picture: {
    kind: 'motion',
    background: '#4a3f9a',
    loop: 4.2,
    still: 1.75,
    frames: [0.2, 0.5, 1.15, 1.75, 2.45],
    draw(pen, time, on) {
      const { c, floor, clamp, mix, ease } = pen;
      const [ground, size, hit, enemy] = [475, 1.15, 0.5, 480];
      floor(ground);
      const since = time - hit;
      const dazed = on ? clamp((since - 0.2) / 0.35) * (1 - clamp((time - 3.4) / 0.4)) : 0;
      const sway = Math.sin((time - 0.9) * 3.1);
      const pose = stanceAt(
        [
          [hit, stances.guard],
          [hit + 0.05, stances.hurt, 'fast'],
          [hit + 0.25, stances.hurt],
          [hit + 0.6, on ? { ...limp, lean: 0.1 } : stances.guard],
          [3.4, on ? limp : stances.guard],
          [3.9, stances.guard],
        ],
        time,
      );
      const swaying: Stance = {
        ...pose,
        lean: pose.lean + sway * 0.36 * dazed,
        hands: pose.hands.map(([x, y]) => [x - sway * 18 * dazed, y]) as Stance['hands'],
      };
      const x = enemy + sway * 12 * dazed;
      const options = { facing: -1, size, sword: 0, colors: fighterColors.purple } as const;
      const { head } = fighterPoints(x, ground, swaying, options);
      const stars = (front: boolean) => {
        for (let i = 0; i < 5; i++) {
          const angle = time * 3.4 + (i / 5) * Math.PI * 2;
          if (Math.sin(angle) > 0 !== front) continue;
          c.globalAlpha = dazed;
          drawBurst(
            pen,
            head[0] + Math.cos(angle) * 78,
            head[1] - 44 + Math.sin(angle) * 20,
            front ? 34 : 25,
            '#ffe14d',
            5,
          );
          c.globalAlpha = 1;
        }
      };
      stars(false);
      drawFighter(pen, x, ground, swaying, {
        ...options,
        hurt: since > 0 && (on ? time < 3.6 : since < 0.5),
      });
      stars(true);
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.34, stances.windUp],
          [hit, stances.strike, 'fast'],
          [hit + 0.15, stances.strike],
          [hit + 0.5, stances.guard],
        ],
        time,
      );
      const away = ease((since - 0.1) / 0.45) - ease((time - 3.6) / 0.45);
      drawFighter(pen, mix(305, 130, away), ground, attacker, { size, sword: 0 });
      if (since > 0 && since < 0.2) drawBurst(pen, 446, 262, 66 * (1 - since * 2));
    },
  },
});
