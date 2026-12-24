import { defineWord } from '../../dictionary/word';
import { drawFigure } from '../../pictures/figure';
import type { Pen } from '../../pictures/picture';

type Point = [number, number];
const scale = 1.42;
const [x, ground] = [230, 496];
const chest: Point = [x, ground - 182 * scale];
const reach = 390;
const targetAt = (angle: number): Point => [
  chest[0] + Math.cos(angle) * reach,
  chest[1] - Math.sin(angle) * reach,
];

/** Aiming `angle` radians upward. Bent: the whole upper body does it. Otherwise only the wrist. */
function shooter(pen: Pen, angle: number, bent: boolean, alpha = 1) {
  const { c } = pen;
  const lean = bent ? -angle * 0.95 : 0;
  const hip: Point = [bent ? angle * 16 : 0, -110];
  const shoulder: Point = [hip[0] + Math.sin(lean) * 74, hip[1] - Math.cos(lean) * 74];
  const arms = bent ? angle : 0;
  const along = (far: number, drop = 0): Point => [
    shoulder[0] + Math.cos(arms) * far + Math.sin(arms) * drop,
    shoulder[1] - Math.sin(arms) * far + Math.cos(arms) * drop,
  ];
  const hand = along(66, 8);
  const [tx, ty] = targetAt(angle);
  const gun = Math.atan2((ty - ground) / scale - hand[1] + 14, (tx - x) / scale - hand[0]);
  const muzzle: Point = [hand[0] + Math.cos(gun) * 92, hand[1] + Math.sin(gun) * 92 - 12];
  c.save();
  c.translate(x, ground);
  c.scale(scale, scale);
  drawFigure(
    pen,
    {
      hip,
      lean,
      feet: [
        [42, -10],
        [-46, -10],
      ],
      hands: [hand, along(82, 16)],
      held: () => {
        c.save();
        c.translate(...hand);
        c.rotate(gun);
        c.fillStyle = '#e8eef2';
        c.beginPath();
        c.roundRect(-44, -24, 136, 24, 7);
        c.fill();
        c.fillStyle = '#2b2230';
        c.fillRect(-10, -6, 18, 26);
        c.restore();
      },
    },
    alpha,
  );
  c.restore();
  return [x + muzzle[0] * scale, ground + muzzle[1] * scale] as Point;
}

export default defineWord({
  name: 'Aim offset',
  summary: 'Upper body bends toward the target',
  meaning:
    'When a character aims up or down, the spine, shoulders, arms and weapon all bend a bit toward the target, on top of whatever the legs are doing.',
  ask: 'Add an aim offset: spread the aim angle over spine, shoulders and arms so the whole upper body bends toward the target, while hips and legs keep their pose. Never rotate only the weapon.',
  right: ['Chest, arms and weapon point the same way', 'Legs do not change'],
  wrong: [
    'Only the gun twisting in stiff hands',
    'The whole body tipping like a plank',
    'Only the head turning (that is head tracking)',
  ],
  searches:
    'aiming up down gun bow points wrong way spine bend look up shoot third person shooter weapon rotates torso twist aim blend',
  confusedWith: ['head-tracking', 'upper-lower-body-split', 'gimbal-lock'],
  order: 34,
  picture: {
    kind: 'motion',
    background: '#7a2f38',
    loop: 4,
    still: 1,
    frames: [0, 0.5, 1, 2.35, 3],
    draw(pen, time, on) {
      const { c, floor } = pen;
      floor(ground);
      const high = 0.49;
      const wave = Math.sin((time / 4) * Math.PI * 2);
      const angle = high * Math.sign(wave) * Math.abs(wave) ** 0.75;
      if (on) for (const ghost of [-high, high]) shooter(pen, ghost, on, 0.17);
      const muzzle = shooter(pen, angle, on);
      const target = targetAt(angle);
      c.save();
      c.strokeStyle = '#ffe9a0';
      c.lineWidth = 7;
      c.setLineDash([16, 13]);
      c.beginPath();
      c.moveTo(...muzzle);
      c.lineTo(...target);
      c.stroke();
      c.restore();
      [44, 30, 15].forEach((radius, i) => {
        c.fillStyle = i % 2 ? '#fff' : '#ff5a4a';
        c.beginPath();
        c.arc(...target, radius, 0, 7);
        c.fill();
      });
    },
  },
});
