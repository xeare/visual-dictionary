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

const sneaking: Stance = {
  ...stances.crouch,
  hands: [
    [-20, -40],
    [40, -30],
  ],
  sword: 0.2,
};
const stab: Stance = {
  ...stances.strike,
  hands: [
    [82, -16],
    [-40, -44],
  ],
  sword: 0,
};
const arched: Stance = {
  ...stances.guard,
  hip: 104,
  lean: -0.5,
  feet: [
    [34, 0],
    [-26, 8],
  ],
  hands: [
    [-40, 60],
    [-54, 40],
  ],
};

export default defineWord({
  name: 'Backstab',
  summary: 'Stab from behind hits far harder',
  meaning:
    'An attack from behind, where the target cannot see it or guard against it, does far more damage and usually plays its own special animation. It rewards sneaking and circling around.',
  ask: 'Add a backstab: when the attacker is behind an unaware target, play a special stab with a much bigger hit effect and a held pose. The same attack from the front gets blocked.',
  right: ['The target faces away', 'The hit looks clearly bigger than a normal one'],
  wrong: ['Works from the front as well', 'Looks the same as a normal hit'],
  searches:
    'behind sneak attack stealth kill critical hit rogue assassin dagger back unaware dark souls spy silent takedown surprise',
  confusedWith: ['guard-break', 'plunging-attack', 'circle-strafing'],
  order: 66,
  picture: {
    kind: 'motion',
    background: '#33364f',
    loop: 3,
    still: 1.1,
    frames: [0.1, 0.6, 0.95, 1.15, 1.9],
    draw(pen, time, on) {
      const { c, floor, clamp, mix, ease } = pen;
      const [ground, size, sword, hit, enemy] = [450, 1, 78, 1, 520];
      floor(ground);
      const since = time - hit;
      const home = ease((time - 2.45) / 0.45);
      const facing = on ? 1 : -1;
      // What the target can see
      c.fillStyle = 'rgba(255, 236, 150, 0.2)';
      c.beginPath();
      c.moveTo(enemy + facing * 20, ground - 214);
      c.lineTo(enemy + facing * 420, ground - 390);
      c.lineTo(enemy + facing * 420, ground);
      c.fill();
      const x = mix(110, 336, ease(time / 0.8)) - 226 * home;
      const target = on
        ? stanceAt(
            [
              [hit, { ...stances.block, sword: 0 }],
              [hit + 0.06, arched, 'fast'],
              [2, arched],
              [2.6, { ...stances.block, sword: 0 }],
            ],
            time,
          )
        : { ...stances.block, sword: 0 };
      const shove = since > 0 ? (on ? 12 : 16) * (1 - (1 - clamp(since / 0.2)) ** 3) * (1 - home) : 0;
      const spot = enemy + shove;
      const options = { facing, size, sword: 0, colors: fighterColors.purple } as const;
      drawFighter(pen, spot, ground, target, { ...options, hurt: on && since > 0 && time < 2.4 });
      const { hand } = fighterPoints(spot, ground, target, options);
      c.fillStyle = '#e9dcc0';
      c.beginPath();
      c.roundRect(hand[0] - 11 + facing * 10, hand[1] - 62, 22, 124, 11);
      c.fill();
      const pose = stanceAt(
        [
          [0, sneaking],
          [hit - 0.08, sneaking],
          [hit, stab, 'fast'],
          [2, stab],
          [2.5, sneaking],
        ],
        time,
      );
      drawFighter(pen, x, ground, pose, { size, sword });
      if (since > 0 && since < (on ? 0.5 : 0.22)) {
        if (on) {
          drawBurst(pen, 500, 296, 175 * (1 - since * 1.5), '#ff5a4a', 12);
          drawBurst(pen, 500, 296, 104 * (1 - since * 1.5), '#fff6d0', 10);
        } else drawBurst(pen, 466, 286, 40 * (1 - since * 2), '#cfd6e6', 7);
      }
    },
  },
});
