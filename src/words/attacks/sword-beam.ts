import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances } from '../../pictures/fight';

export default defineWord({
  name: 'Sword beam',
  summary: 'The swing flies off as energy',
  meaning:
    'Swinging the weapon sends a glowing crescent flying forward, so a close-range fighter can hit someone far away. It keeps the shape and tilt of the swing that made it.',
  ask: 'Add a sword beam: at the moment of the swing, release a glowing crescent shaped like the slash that flies straight ahead at a steady speed and bursts on the first enemy it touches.',
  right: ['The crescent leaves exactly as the blade swings', 'It keeps its shape and speed while flying'],
  wrong: [
    'A glowing trail that stays by the sword (that is a slash arc)',
    'A long continuous ray (that is an energy beam)',
    'A round fireball that does not match the swing',
  ],
  searches:
    'flying slash crescent projectile energy wave zelda master sword ranged sword wave getsuga tensho air slash blade beam shoot from sword',
  confusedWith: ['slash-arc', 'energy-beam', 'homing-projectile'],
  order: 92,
  picture: {
    kind: 'motion',
    background: '#152f52',
    loop: 2.8,
    still: 0.98,
    frames: [0.2, 0.68, 0.88, 1.08, 1.32],
    draw(pen, time, on) {
      const { c, floor, clamp, mix } = pen;
      const [ground, size, x, enemy, swing, hit] = [440, 0.92, 120, 640, 0.65, 1.28];
      floor(ground);
      const since = time - hit;
      const pose = stanceAt(
        [
          [0.1, stances.guard],
          [0.45, stances.windUp],
          [swing - 0.08, stances.windUp],
          [swing, stances.strike, 'fast'],
          [1.7, stances.strike],
          [2.3, stances.guard],
        ],
        time,
      );
      const struck = on && since > 0;
      const target = stanceAt(
        struck
          ? [
              [hit, stances.guard],
              [hit + 0.06, stances.hurt, 'fast'],
              [2, stances.hurt],
              [2.5, stances.guard],
            ]
          : [[0, stances.guard]],
        time,
      );
      const shove = struck ? 30 * (1 - (1 - clamp(since / 0.25)) ** 3) * (1 - clamp((time - 2) / 0.6)) : 0;
      drawFighter(pen, enemy + shove, ground, target, {
        facing: -1,
        size,
        sword: 0,
        colors: fighterColors.purple,
        hurt: struck && time < 2.2,
      });
      drawFighter(pen, x, ground, pose, { size });
      const crescent = (at: number, alpha: number) => {
        c.save();
        c.translate(at, 292);
        c.rotate(0.12);
        for (const [grow, color] of [
          [1.28, '#38c8ff55'],
          [1.1, '#5fdcff'],
          [0.86, '#f2fdff'],
        ] as const) {
          c.globalAlpha = alpha;
          c.fillStyle = color;
          c.beginPath();
          c.ellipse(-60, 0, 78 * grow, 124 * (0.9 + grow * 0.1), 0, -1.35, 1.35);
          c.ellipse(-104 - 8 * grow, 0, 92 * (2 - grow) + 6, 124 * (0.9 + grow * 0.1), 0, 1.15, -1.15, true);
          c.fill();
        }
        c.restore();
      };
      if (on && time > swing && time < hit) {
        const part = (time - swing) / (hit - swing);
        const at = mix(330, 620, part);
        for (let i = 3; i > 0; i--) if (at - i * 62 > 270) crescent(at - i * 62, 0.24 - i * 0.05);
        crescent(at, 1);
      }
      if (struck && since < 0.35) {
        drawBurst(pen, 618, 292, 130 * (1 - since * 1.6), '#5fdcff', 11);
        drawBurst(pen, 618, 292, 78 * (1 - since * 1.6), '#ffffff', 9);
      }
    },
  },
});
