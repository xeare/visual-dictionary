import { defineWord } from '../../dictionary/word';
import { joint } from '../../pictures/figure';
import type { Pen } from '../../pictures/picture';

type Point = [x: number, number];

interface FighterPose {
  hip: Point;
  feet: [Point, Point];
  hands: [Point, Point];
  torsoLean: number;
  headTilt: number;
  frontToeLift: number;
}

const guard: FighterPose = {
  hip: [0, -118],
  feet: [
    [38, -10],
    [-36, -10],
  ],
  hands: [
    [48, -142],
    [64, -156],
  ],
  torsoLean: 0.08,
  headTilt: 0.04,
  frontToeLift: 0,
};

const flinch: FighterPose = {
  hip: [-34, -112],
  feet: [
    [10, -36],
    [-36, -10],
  ],
  hands: [
    [8, -196],
    [-16, -238],
  ],
  torsoLean: -0.68,
  headTilt: -1.14,
  frontToeLift: -11,
};

const anchorX = 426;
const floorY = 450;
const figureScale = 1.16;

function drawFighter(pen: Pen, pose: FighterPose, alpha = 1) {
  const { c, limb } = pen;
  const [near, far] = ['#ffc93c', '#c98a1c'];
  const { hip, feet, hands, torsoLean, headTilt, frontToeLift } = pose;

  const waist: Point = [hip[0] + Math.sin(torsoLean * 0.65) * 38, hip[1] - Math.cos(torsoLean * 0.65) * 38];
  const shoulder: Point = [
    waist[0] + Math.sin(torsoLean * 1.15) * 38,
    waist[1] - Math.cos(torsoLean * 1.15) * 38,
  ];
  const head: Point = [
    shoulder[0] + Math.sin(headTilt) * 41 + Math.cos(headTilt) * 4,
    shoulder[1] - Math.cos(headTilt) * 41 + Math.sin(headTilt) * 4,
  ];

  c.save();
  c.globalAlpha = alpha;
  c.translate(anchorX, floorY);
  c.scale(-figureScale, figureScale);

  const leg = (foot: Point, color: string, toeLift: number) => {
    limb([hip, joint(hip, foot, 60, 60, 1), foot], 24, color);
    limb([foot, [foot[0] + 20, foot[1] + 1 + toeLift]], 19, color);
  };
  const arm = (hand: Point, color: string) =>
    limb([shoulder, joint(shoulder, hand, 46, 46, -1), hand], 19, color);

  arm(hands[1], far);
  leg(feet[1], far, 0);
  limb([hip, waist, shoulder], 50, near);
  leg(feet[0], near, frontToeLift);

  c.save();
  c.translate(...head);
  c.rotate(headTilt);
  c.fillStyle = near;
  c.beginPath();
  c.arc(0, 0, 34, 0, 7);
  c.fill();
  c.fillStyle = '#17130f';
  c.beginPath();
  c.ellipse(17, -3, 5, 8, 0, 0, 7);
  c.fill();
  c.restore();

  arm(hands[0], '#f0b428');
  c.restore();
}

export default defineWord({
  name: 'Hit reaction',
  summary: 'Body flinches back when hit',
  meaning:
    'When a character takes a blow, their body snaps away from the strike, head whipping back and torso arching, before recovering to stance. It shows the direction and force of a hit without sending them flying.',
  ask: 'Add directional hit reactions: snap the head and upper body away from the strike within 50 to 80 ms, then recover in about 0.3 seconds, instead of staying stiff or sliding away.',
  right: [
    'The head and torso snap away from the side that was hit',
    'Feet stay mostly grounded and the body recovers into stance',
  ],
  wrong: [
    'Standing stiff like a statue while taking hits',
    'Flinching the same way no matter which side the hit came from',
    'Sliding across the floor (that is knockback) or collapsing limp (that is ragdoll)',
  ],
  searches:
    'flinch stagger hurt animation pain recoil hitstun wince jolt punch feedback damage animation stiff statue no reaction enemy ignores hits directional',
  confusedWith: ['ragdoll', 'knockback', 'hit-flash', 'hitstun', 'launch', 'directional-flinch', 'dizzy'],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#6a2442',
    loop: 2.0,
    still: 0.63,
    frames: [0.26, 0.47, 0.63, 1.02, 1.52],
    draw(pen, time, on) {
      const { c, floor, arrow, ease, mix, clamp } = pen;
      const impact = 0.45;
      const since = Math.max(0, time - impact);
      const hitX = 390;
      const hitY = 252;

      floor(floorY);

      const snap = time >= impact ? 1 - (1 - clamp(since / 0.14)) ** 3 : 0;
      const recover = time >= impact ? ease((since - 0.18) / 0.77) : 0;
      const recoil = on ? snap * (1 - recover) : 0;

      const headSnap = time >= impact ? 1 - (1 - clamp(Math.max(0, since - 0.02) / 0.14)) ** 2.6 : 0;
      const headRecover = time >= impact ? ease((since - 0.22) / 0.78) : 0;
      const headRecoil = on ? headSnap * (1 - headRecover) : 0;

      const lerpPoint = (a: Point, b: Point, t: number): Point => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
      const footLiftAmount = Math.sin(clamp(recoil) * Math.PI * 0.5) ** 1.3;

      const current: FighterPose = {
        hip: lerpPoint(guard.hip, flinch.hip, recoil),
        feet: [lerpPoint(guard.feet[0], flinch.feet[0], footLiftAmount), guard.feet[1]],
        hands: [
          lerpPoint(guard.hands[0], flinch.hands[0], recoil),
          lerpPoint(guard.hands[1], flinch.hands[1], recoil),
        ],
        torsoLean: mix(guard.torsoLean, flinch.torsoLean, recoil),
        headTilt: mix(guard.headTilt, flinch.headTilt, headRecoil),
        frontToeLift: mix(guard.frontToeLift, flinch.frontToeLift, footLiftAmount),
      };

      // Faint upright stance ghost and recoil arc when hit reaction is on
      if (on && recoil > 0.04) {
        drawFighter(pen, guard, 0.24 * Math.min(1, recoil * 1.4));
        if (recoil > 0.44) {
          c.save();
          c.globalAlpha = 0.88 * Math.min(1, (recoil - 0.44) * 2.2);
          arrow(
            [
              [442, 118],
              [484, 108],
              [524, 118],
              [556, 144],
            ],
            7.5,
          );
          c.restore();
        }
      }

      drawFighter(pen, current);

      // Incoming strike orb & impact burst (100% identical in without and with)
      if (time < impact) {
        const fly = clamp(time / impact);
        const orbX = mix(40, hitX - 10, fly ** 1.25);

        // Speed streak behind the incoming strike
        const grad = c.createLinearGradient(orbX - 126, hitY, orbX, hitY);
        grad.addColorStop(0, 'rgba(104, 236, 255, 0)');
        grad.addColorStop(1, 'rgba(104, 236, 255, 0.88)');
        c.save();
        c.strokeStyle = grad;
        c.lineWidth = 24;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(orbX - 126, hitY);
        c.lineTo(orbX, hitY);
        c.stroke();

        // Outer cyan glow and white-hot core
        c.fillStyle = '#68ecff';
        c.beginPath();
        c.arc(orbX, hitY, 22, 0, 7);
        c.fill();
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(orbX + 4, hitY, 12, 0, 7);
        c.fill();
        c.restore();
      } else if (since < 0.44) {
        const life = clamp(since / 0.44);
        const fade = (1 - life) ** 0.95;

        c.save();
        // Expanding cyan impact ring at chest hit point
        c.strokeStyle = `rgba(104, 236, 255, ${0.92 * fade})`;
        c.lineWidth = 6 * (1 - life * 0.45);
        c.beginPath();
        c.arc(hitX, hitY, 18 + life * 50, 0, 7);
        c.stroke();

        // Crisp radiating impact spikes
        c.strokeStyle = `rgba(255, 255, 255, ${0.98 * fade})`;
        c.lineWidth = 7 * (1 - life * 0.35);
        c.lineCap = 'round';
        for (const angle of [-2.45, -1.75, -0.85, 0.0, 0.85, 1.75, 2.45]) {
          const r1 = 16 + life * 22;
          const r2 = 46 + life * 48;
          c.beginPath();
          c.moveTo(hitX + Math.cos(angle) * r1, hitY + Math.sin(angle) * r1);
          c.lineTo(hitX + Math.cos(angle) * r2, hitY + Math.sin(angle) * r2);
          c.stroke();
        }

        // Core flash dot right on contact
        if (life < 0.55) {
          c.fillStyle = `rgba(255, 255, 255, ${1 - life / 0.55})`;
          c.beginPath();
          c.arc(hitX, hitY, 24 * (1 - life * 0.8), 0, 7);
          c.fill();
        }
        c.restore();
      }
    },
  },
});
