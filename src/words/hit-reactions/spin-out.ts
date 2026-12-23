import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const twirl: Stance = {
  ...stances.guard,
  hip: 114,
  lean: 0.04,
  feet: [
    [10, 0],
    [-12, 16],
  ],
  hands: [
    [72, 6],
    [-70, 2],
  ],
};

export default defineWord({
  name: 'Spin-out',
  summary: 'Twirls upright like a top',
  meaning:
    'A blow from the side, usually to the head, spins the target around on its feet several times like a top. The spin slows down, then the target drops or stumbles.',
  ask: 'Add a spin-out reaction: when hit from the side, whirl the target upright around its own vertical axis two or three times, arms swinging outward, slowing down, then let it drop.',
  right: [
    'Turns around an upright line, feet close together',
    'Arms swing out, and the spin slows at the end',
  ],
  wrong: [
    'Rolling head over heels (that is a tumble)',
    'Spinning at one steady speed and stopping dead',
    'The attacker spinning (that is a spin attack)',
  ],
  searches:
    'spinning top twirl whirl pirouette hook punch turn around corkscrew cartoon ballerina spin after hit rotate knocked dizzy',
  confusedWith: ['tumble', 'spin-attack', 'dizzy'],
  order: 57,
  picture: {
    kind: 'motion',
    background: '#a8452f',
    loop: 3.2,
    still: 0.78,
    frames: [0.3, 0.58, 0.8, 1.15, 2],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      const [ground, size, hit, stops, enemy] = [465, 1.1, 0.5, 1.6, 480];
      floor(ground);
      const since = time - hit;
      const part = on ? clamp(since / (stops - hit)) : 0;
      const turned = (1 - (1 - part) ** 2) * 3.5;
      const fade = clamp((time - 2.75) / 0.4);
      const pose = stanceAt(
        on
          ? [
              [hit, stances.guard],
              [hit + 0.08, twirl, 'fast'],
              [stops - 0.15, twirl],
              [stops + 0.15, { ...stances.stagger, hip: 80 }],
              [
                stops + 0.4,
                {
                  ...stances.down,
                  turn: -1.57,
                  feet: [
                    [4, -84],
                    [-2, -78],
                  ],
                },
                'fast',
              ],
            ]
          : [
              [hit, stances.guard],
              [hit + 0.05, stances.hurt, 'fast'],
              [1, stances.hurt],
              [1.5, stances.guard],
            ],
        time,
      );
      const spinning = on && part > 0 && part < 1;
      const strength = Math.sqrt(1 - part);
      const loops = (front: boolean) => {
        if (!spinning) return;
        c.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          c.strokeStyle = `rgba(255, 240, 215, ${0.85 * strength})`;
          c.lineWidth = 11 - i;
          const start = (front ? 0 : Math.PI) + 0.25;
          c.beginPath();
          c.ellipse(enemy, ground - 40 - i * 66, 62 + i * 24, 13 + i * 3, 0, start, start + Math.PI - 0.5);
          c.stroke();
        }
      };
      loops(false);
      const purple = { size, sword: 0, colors: fighterColors.purple } as const;
      const facing = -Math.cos(turned * Math.PI * 2);
      c.save();
      c.translate(enemy, 0);
      c.scale(spinning ? Math.sign(facing || 1) * Math.max(0.3, Math.abs(facing)) : 1, 1);
      drawFighter(pen, 0, ground, pose, {
        ...purple,
        facing: spinning ? 1 : on && part >= 1 ? 1 : -1,
        hurt: since > 0 && (on || time < 1.2),
        alpha: 1 - fade,
      });
      c.restore();
      if (fade) drawFighter(pen, enemy, ground, stances.guard, { ...purple, facing: -1, alpha: fade });
      loops(true);
      const hook: Stance = {
        ...stances.strike,
        hands: [
          [80, 26],
          [-40, -44],
        ],
      };
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.34, stances.windUp],
          [hit, hook, 'fast'],
          [1, hook],
          [1.5, stances.guard],
        ],
        time,
      );
      drawFighter(pen, 285, ground, attacker, { size, sword: 0 });
      if (since > 0 && since < 0.22) drawBurst(pen, 446, 230, 70 * (1 - since * 2));
    },
  },
});
