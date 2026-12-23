import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const coiled: Stance = { ...stances.windUp, hip: 88, lean: -0.1 };
const spinning: Stance = {
  ...stances.guard,
  hip: 100,
  lean: 0.05,
  feet: [
    [16, 0],
    [-20, 18],
  ],
  hands: [
    [84, -26],
    [-70, -24],
  ],
  sword: 0,
};

export default defineWord({
  name: 'Spin attack',
  summary: 'Full turn that hits all around',
  meaning:
    'The attacker whirls in a full circle with the weapon held out, hitting everyone nearby at once, in front and behind. It is the classic answer to being surrounded.',
  ask: 'Add a spin attack: a short crouch, then one fast full turn with the weapon held straight out, hitting every enemy within reach on all sides, with a ring-shaped trail at waist height.',
  right: ['Enemies on both sides are hit', 'The trail closes into a full ring'],
  wrong: [
    'Only the enemy in front is hit',
    'Spinning on and on with no wind-up or end',
    'Turning around with nothing hitting',
  ],
  searches:
    'whirlwind spinning slash 360 circle tornado zelda link surrounded crowd around area aoe garen barbarian whirl cyclone',
  confusedWith: ['slash-arc', 'combo-chain', 'spin-out'],
  order: 46,
  picture: {
    kind: 'motion',
    background: '#0f5f66',
    loop: 2.8,
    still: 0.97,
    frames: [0.2, 0.5, 0.72, 0.95, 1.4],
    draw(pen, time, on) {
      const { c, floor, clamp, ease } = pen;
      const [ground, size, x, start, end] = [440, 0.9, 380, 0.6, 1.1];
      floor(ground);
      const turned = on ? clamp((time - start) / (end - start)) : 0;
      const ring = (from: number, to: number, alpha: number) => {
        c.strokeStyle = `rgba(220, 255, 250, ${alpha})`;
        c.lineWidth = 20;
        c.lineCap = 'butt';
        c.beginPath();
        c.ellipse(x, ground - 138, 214, 46, 0, from, to);
        c.stroke();
      };
      const fade = on ? 1 - clamp((time - end) / 0.5) : 0;
      const back = ease((time - 2.2) / 0.5);
      // Struck in front, and behind too when the blade comes all the way around
      for (const [side, hit, struck] of [
        [1, on ? start + 0.06 : start + 0.08, true],
        [-1, start + 0.3, on],
      ] as const) {
        const since = struck ? time - hit : -1;
        const shove = since > 0 ? (on ? 74 : 34) * (1 - (1 - clamp(since / 0.35)) ** 3) * (1 - back) : 0;
        const pose = stanceAt(
          struck
            ? [
                [hit, stances.guard],
                [hit + 0.06, stances.hurt, 'fast'],
                [1.7, stances.hurt],
                [2.2, stances.guard],
              ]
            : [[0, stances.guard]],
          time,
        );
        drawFighter(pen, x + side * (206 + shove), ground, pose, {
          facing: side === 1 ? -1 : 1,
          size,
          sword: 0,
          colors: fighterColors.purple,
          hurt: since > 0 && time < 1.9,
        });
      }
      if (turned > 0) ring(Math.PI, Math.PI * (1 + clamp(turned * 2)), 0.5 * fade);
      const pose = stanceAt(
        on
          ? [
              [0.1, stances.guard],
              [0.45, coiled],
              [start, coiled],
              [start + 0.05, spinning, 'fast'],
              [end + 0.2, spinning],
              [1.8, stances.guard],
            ]
          : [
              [0.2, stances.guard],
              [0.45, stances.windUp],
              [start, stances.windUp],
              [start + 0.08, stances.strike, 'fast'],
              [1.3, stances.strike],
              [1.8, stances.guard],
            ],
        time,
      );
      // Seen from the side, a turning body narrows and then faces the other way.
      const facing = Math.cos(turned * Math.PI * 4);
      c.save();
      c.translate(x, 0);
      c.scale(Math.sign(facing || 1) * Math.max(0.35, Math.abs(facing)), 1);
      drawFighter(pen, 0, ground, pose, { size });
      c.restore();
      if (turned > 0) ring(0, Math.PI * clamp(turned * 2), 0.95 * fade);
      for (const [side, hit] of [
        [1, start + 0.06],
        [-1, start + 0.3],
      ] as const) {
        const since = time - hit;
        if (since > 0 && since < 0.3 && (on || side === 1))
          drawBurst(pen, x + side * 200, ground - 142, 72 * (1 - since * 1.8));
      }
    },
  },
});
