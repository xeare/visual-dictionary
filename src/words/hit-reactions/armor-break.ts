import { defineWord } from '../../dictionary/word';
import {
  drawBurst,
  drawFighter,
  fighterColors,
  fighterPoints,
  scatter,
  stanceAt,
  stances,
} from '../../pictures/fight';

const steel = ['#aebccb', '#7f90a3', '#d6e0ea'] as const;

export default defineWord({
  name: 'Armor break',
  summary: 'Protective plates shatter and fly off',
  meaning:
    'After enough hits the armor cracks and bursts apart, plates flying in all directions, and the soft body underneath is exposed. It shows that the hard part is over and real damage begins now.',
  ask: 'Add an armor break: show cracks as the armor weakens, then on the breaking hit burst the plates off as separate pieces that fall to the floor, leaving the target visibly bare and staggered.',
  right: ['Separate plates fly off and land', 'The target looks clearly different without its armor'],
  wrong: [
    'Armor vanishing between two frames',
    'The target ignoring the hit (that is hyper armor)',
    'The whole target shattering (that is a fracture)',
  ],
  searches:
    'shield break armour destroyed plates fly off vulnerable exposed weak point stagger monster hunter part break crack shell helmet knocked off',
  confusedWith: ['hyper-armor', 'fracture', 'guard-break', 'disarm', 'weak-point'],
  order: 107,
  picture: {
    kind: 'motion',
    background: '#2e4a3a',
    loop: 3.4,
    still: 0.74,
    frames: [0.3, 0.56, 0.74, 1, 1.8],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      const [ground, size, hit, enemy] = [465, 1.15, 0.55, 480];
      floor(ground);
      const since = time - hit;
      const fade = clamp((time - 2.85) / 0.4);
      const bare = on && since > 0;
      const pose = stanceAt(
        on
          ? [
              [hit, stances.guard],
              [hit + 0.06, stances.hurt, 'fast'],
              [1.3, stances.hurt],
              [1.7, stances.stagger],
              [2.5, stances.stagger],
              [3, stances.guard],
            ]
          : [
              [hit, stances.guard],
              [hit + 0.05, { ...stances.guard, lean: -0.08 }, 'fast'],
              [1, stances.guard],
            ],
        time,
      );
      const options = { facing: -1, size, sword: 0, colors: fighterColors.purple } as const;
      const x = enemy + (bare ? 26 * (1 - (1 - clamp(since / 0.25)) ** 3) * (1 - fade) : 0);
      drawFighter(pen, x, ground, pose, { ...options, hurt: bare && time < 2.7 });
      const armor = (alpha: number) => {
        const { head, chest } = fighterPoints(x, ground, pose, options);
        c.save();
        c.globalAlpha = alpha;
        // Helmet with a slit, breastplate, shoulder guard and shin guards
        c.translate(...head);
        c.fillStyle = steel[0];
        c.beginPath();
        c.arc(0, 0, 45, Math.PI * 0.98, Math.PI * 2.02);
        c.lineTo(43, 30);
        c.lineTo(-40, 30);
        c.fill();
        c.fillStyle = '#17130f';
        c.fillRect(-44, -8, 42, 13);
        c.fillStyle = '#d8402f';
        c.beginPath();
        c.ellipse(16, -50, 34, 14, 0.35, 0, 7);
        c.fill();
        c.translate(chest[0] - head[0], chest[1] - head[1]);
        c.rotate(pose.lean * -1);
        c.fillStyle = steel[0];
        c.beginPath();
        c.roundRect(-40, -44, 80, 104, 22);
        c.fill();
        c.fillStyle = steel[2];
        c.beginPath();
        c.roundRect(-34, -36, 20, 76, 10);
        c.fill();
        c.fillStyle = steel[1];
        c.beginPath();
        c.arc(8, -28, 27, 0, 7);
        c.fill();
        c.restore();
      };
      if (!bare) armor(1);
      else if (fade) armor(fade);
      if (bare) {
        c.globalAlpha = 1 - fade;
        for (let i = 0; i < 13; i++) {
          const angle = -Math.PI * (0.05 + 0.9 * scatter(i + 3));
          const speed = 190 + 300 * scatter(i + 20);
          const top = 300 - (i % 5) * 34;
          const fallen = ground - 8;
          let py = top + Math.sin(angle) * speed * since + 560 * since * since;
          // Works out when it touches the floor, so it stops there.
          const v = -Math.sin(angle) * speed;
          const lands = (v + Math.sqrt(v * v + 4 * 560 * (fallen - top))) / (2 * 560);
          const t = Math.min(since, lands);
          py = Math.min(fallen, py);
          if (since > lands) py = fallen;
          c.save();
          c.translate(enemy + Math.cos(angle) * speed * t * 0.95, py);
          c.rotate(since > lands ? 0 : angle + (scatter(i + 50) - 0.5) * 14 * (t - lands));
          c.fillStyle = steel[i % 3]!;
          const s = 16 + 20 * scatter(i + 70);
          c.beginPath();
          c.lineTo(-s, 6);
          c.lineTo(-s * 0.7, -s * 0.7);
          c.lineTo(s * 0.5, -s * 0.85);
          c.lineTo(s, 6);
          c.fill();
          c.restore();
        }
        c.globalAlpha = 1;
      }
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.38, stances.windUp],
          [hit, stances.strike, 'fast'],
          [1.2, stances.strike],
          [1.8, stances.guard],
        ],
        time,
      );
      drawFighter(pen, 215, ground, attacker, { size, sword: 120 });
      if (since > 0 && since < 0.24) drawBurst(pen, 432, 290, (on ? 112 : 46) * (1 - since * 2));
    },
  },
});
