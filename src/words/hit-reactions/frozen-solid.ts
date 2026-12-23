import { defineWord } from '../../dictionary/word';
import {
  drawBurst,
  drawFighter,
  fighterColors,
  scatter,
  stanceAt,
  stances,
  type Stance,
} from '../../pictures/fight';

const caught: Stance = {
  ...stances.hurt,
  hip: 106,
  lean: -0.2,
  hands: [
    [58, 30],
    [-46, 34],
  ],
};

export default defineWord({
  name: 'Frozen solid',
  summary: 'Stopped mid-move inside an ice block',
  meaning:
    'An ice attack stops the target in the middle of a movement and seals it in a block of ice. Nothing on it moves at all until the ice cracks and shatters, often from the next hit.',
  ask: 'Add a frozen-solid reaction: stop the target’s animation completely mid-pose, seal it in a clear blue ice block for about 2 seconds, then crack the ice and shatter it into falling chunks.',
  right: ['The pose is completely still, not even breathing', 'Cracks appear before it shatters'],
  wrong: [
    'A blue tint while it keeps moving',
    'Frost on the surface only (that is ice and frost)',
    'Ice vanishing with no shatter',
  ],
  searches:
    'freeze ice block frozen stopped cold encased statue shatter sub zero frost spell iced immobile cryo mei popsicle',
  confusedWith: ['ice-and-frost', 'hit-stop', 'fracture', 'electrocution'],
  order: 36,
  picture: {
    kind: 'motion',
    background: '#0e7490',
    loop: 3.6,
    still: 1.3,
    frames: [0.2, 0.6, 1.3, 2.05, 2.4],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      const [ground, size, hit, breaks, enemy] = [465, 1.1, 0.55, 2.15, 480];
      floor(ground);
      const iced = on && time > hit && time < breaks;
      const pose = stanceAt(
        on
          ? [
              [hit, stances.guard],
              [hit + 0.05, caught, 'fast'],
              [breaks, caught],
              [breaks + 0.25, stances.stagger],
              [2.9, stances.stagger],
              [3.4, stances.guard],
            ]
          : [
              [hit, stances.guard],
              [hit + 0.05, stances.hurt, 'fast'],
              [1, stances.hurt],
              [1.5, stances.guard],
            ],
        time,
      );
      drawFighter(pen, enemy, ground, pose, {
        facing: -1,
        size,
        sword: 0,
        colors: iced ? ['#8fb4ee', '#5f86c4', '#7fa4e0'] : fighterColors.purple,
        hurt: time > hit && time < (on ? 3 : 1.2),
      });
      const corners: [number, number][] = [
        [-128, 12],
        [-140, -150],
        [-96, -300],
        [-10, -326],
        [92, -300],
        [128, -170],
        [120, 12],
      ];
      if (iced) {
        const grow = clamp((time - hit) / 0.14);
        const at = ([x, y]: [number, number], s = 1) =>
          [enemy + x * s * grow, ground + (y + 150) * s * grow - 150 * grow] as const;
        c.fillStyle = 'rgba(190, 240, 255, 0.42)';
        c.strokeStyle = '#eafaff';
        c.lineWidth = 9;
        c.lineJoin = 'round';
        c.beginPath();
        for (const corner of corners) c.lineTo(...at(corner));
        c.closePath();
        c.fill();
        c.stroke();
        // Faces of the block catching light
        c.fillStyle = 'rgba(255, 255, 255, 0.38)';
        for (const face of [
          [corners[1]!, corners[2]!, [-70, -190]],
          [corners[3]!, corners[4]!, [40, -266]],
          [corners[5]!, corners[6]!, [84, -60]],
        ] as [number, number][][]) {
          c.beginPath();
          for (const corner of face) c.lineTo(...at(corner));
          c.fill();
        }
        const cracked = clamp((time - 1.75) / 0.25);
        if (cracked > 0)
          for (let i = 0; i < 7; i++) {
            const angle = (i / 7) * Math.PI * 2 + 0.3;
            const spot = (r: number, bend: number): [number, number] => [
              enemy - 20 + Math.cos(angle + bend) * r * cracked,
              ground - 170 + Math.sin(angle + bend) * r * cracked * 1.2,
            ];
            pen.limb([spot(0, 0), spot(45, 0.3), spot(80, -0.1), spot(116, 0.15)], 6, '#ffffff');
          }
      }
      const loose = time - breaks;
      if (on && loose > 0 && loose < 1.1) {
        c.globalAlpha = 1 - clamp((loose - 0.6) / 0.5);
        for (let i = 0; i < 20; i++) {
          const angle = scatter(i) * Math.PI * 2;
          const speed = 160 + 240 * scatter(i + 30);
          const px = enemy + Math.cos(angle) * (50 + speed * loose);
          const py = ground - 160 + Math.sin(angle) * (90 + speed * 0.7 * loose) + 620 * loose * loose;
          c.save();
          c.translate(px, Math.min(py, ground - 6));
          c.rotate(angle + loose * 5 * (scatter(i + 60) - 0.5));
          c.fillStyle = i % 3 ? '#bdeeff' : '#f2fcff';
          const s = 14 + 24 * scatter(i + 90);
          c.beginPath();
          c.lineTo(-s, s * 0.5);
          c.lineTo(-s * 0.2, -s);
          c.lineTo(s, s * 0.3);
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
          [1, stances.strike],
          [1.5, stances.guard],
        ],
        time,
      );
      drawFighter(pen, 205, ground, attacker, { size, sword: 110, swordColor: '#bdf1ff' });
      const since = time - hit;
      if (since > 0 && since < 0.2) drawBurst(pen, 440, 300, 70 * (1 - since * 2), '#dff8ff');
    },
  },
});
