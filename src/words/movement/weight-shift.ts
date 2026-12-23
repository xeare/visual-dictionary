import { defineWord } from '../../dictionary/word';
import { joint } from '../../pictures/figure';
import type { Pen } from '../../pictures/picture';

type Point = [x: number, y: number];

const ground = 428;
const blockX = 438;
const blockTop = 356;
const blockW = 198;

const leftStart: Point = [282, ground];
const rightStart: Point = [402, ground];
const rightLand: Point = [494, blockTop];
const leftEnd: Point = [424, 352];

const resetAt = 2.6;
const thigh = 82;
const shin = 80;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface State {
  hip: Point;
  leftFoot: Point;
  rightFoot: Point;
  lean: number;
  shiftDir: -1 | 0 | 1;
  shiftAmount: number;
}

/** The step up, then a small hop back to the start so the loop closes. */
function poseAt(time: number, on: boolean): State {
  const back = smooth((time - resetAt) / 0.42);
  const pose = stepUp(Math.min(time, resetAt), on);
  if (back === 0) return pose;
  const start = stepUp(0, on);
  const hop = Math.sin(back * Math.PI) * 44;
  const blend = (a: Point, b: Point): Point => [lerp(a[0], b[0], back), lerp(a[1], b[1], back) - hop];
  return {
    hip: blend(pose.hip, start.hip),
    leftFoot: blend(pose.leftFoot, start.leftFoot),
    rightFoot: blend(pose.rightFoot, start.rightFoot),
    lean: pose.lean * (1 - back),
    shiftDir: 0,
    shiftAmount: 0,
  };
}

function stepUp(time: number, on: boolean): State {
  const preShift = smooth((time - 0.34) / 0.44);
  const rightStep = smooth((time - 0.86) / 0.76);
  const transfer = smooth((time - 1.36) / 0.6);
  const rise = smooth((time - 1.7) / 0.5);
  const leftLift = smooth((time - 1.64) / 0.42);

  // Feet follow the exact same path in both versions; right foot lifts high before reaching across
  const rightArc = Math.sin(rightStep * Math.PI);
  const rightFoot: Point = [
    lerp(rightStart[0], rightLand[0], rightStep ** 1.4),
    lerp(rightStart[1], rightLand[1], rightStep) - rightArc * 94,
  ];

  const leftArc = Math.sin(leftLift * Math.PI);
  const leftFoot: Point = [
    lerp(leftStart[0], leftEnd[0], leftLift),
    lerp(leftStart[1], leftEnd[1], leftLift) - leftArc * 36,
  ];

  const baseMidX = (leftStart[0] + rightStart[0]) / 2; // 342
  const stepMidX = (leftStart[0] + rightLand[0]) / 2; // 388

  let hipX: number;
  let hipY: number;
  let lean = 0;
  let shiftDir: -1 | 0 | 1 = 0;
  let shiftAmount = 0;

  if (on) {
    // Shift hips over planted left foot BEFORE lifting right foot, then transfer cleanly over right foot on the block
    const overLeftX = leftStart[0];
    const overRightX = rightLand[0];
    hipX = lerp(baseMidX, overLeftX, preShift);
    hipX = lerp(hipX, overRightX, transfer);

    // Natural upright standing height, rising smoothly onto the block as weight transfers onto the right foot
    const standY = ground - 152;
    const balancedLeftY = ground - 156;
    const balancedRightY = blockTop - 154;
    hipY = lerp(standY, balancedLeftY, preShift);
    hipY = lerp(hipY, balancedRightY, rise) - Math.sin(transfer * Math.PI) * 6;

    // Slight natural upright balance tilt so head stays stacked over the support foot
    lean = -0.05 * preShift * (1 - transfer) + 0.04 * transfer;

    if (transfer > 0.05) {
      shiftDir = 1;
      shiftAmount = transfer;
    } else if (preShift > 0.05) {
      shiftDir = -1;
      shiftAmount = preShift;
    }
  } else {
    // Without weight shift: hips stay rigidly centered over empty space while legs lift
    hipX = lerp(baseMidX, stepMidX, smooth((time - 0.9) / 0.85));
    hipY = lerp(ground - 152, blockTop - 118, smooth((time - 1.1) / 0.95));
  }

  return { hip: [hipX, hipY], leftFoot, rightFoot, lean, shiftDir, shiftAmount };
}

function drawFrontFigure(pen: Pen, state: State, alpha = 1) {
  const { c, limb } = pen;
  const { hip, leftFoot, rightFoot, lean } = state;

  const bodyColor = '#ffc93c';
  const limbColor = '#f0b428';
  const backLimb = '#d99b1e';

  const shoulderCenter: Point = [hip[0] + Math.sin(lean) * 76, hip[1] - Math.cos(lean) * 76];
  const head: Point = [shoulderCenter[0] + Math.sin(lean) * 42, shoulderCenter[1] - Math.cos(lean) * 42];

  const leftHip: Point = [hip[0] - 16, hip[1] + 6];
  const rightHip: Point = [hip[0] + 16, hip[1] + 6];
  const leftShoulder: Point = [shoulderCenter[0] - 24, shoulderCenter[1] + 6];
  const rightShoulder: Point = [shoulderCenter[0] + 24, shoulderCenter[1] + 6];

  // Knees bend slightly outward so the front-facing stance reads cleanly
  const leftKnee = joint(leftHip, leftFoot, thigh, shin, -1);
  const rightKnee = joint(rightHip, rightFoot, thigh, shin, 1);

  // Simple relaxed arms that stay clear of the hips
  const leftHand: Point = [leftShoulder[0] - 24, leftShoulder[1] + 74];
  const rightHand: Point = [rightShoulder[0] + 26, rightShoulder[1] + 70];
  const leftElbow = joint(leftShoulder, leftHand, 44, 42, -1);
  const rightElbow = joint(rightShoulder, rightHand, 44, 42, 1);

  c.save();
  c.globalAlpha = alpha;

  // Arms behind torso edge
  limb([leftShoulder, leftElbow, leftHand], 17, limbColor);
  limb([rightShoulder, rightElbow, rightHand], 17, limbColor);

  // Legs + horizontal feet
  const drawLeg = (hipJoint: Point, knee: Point, foot: Point, dir: -1 | 1, color: string) => {
    limb([hipJoint, knee, foot], 22, color);
    limb(
      [
        [foot[0] - dir * 4, foot[1] - 2],
        [foot[0] + dir * 18, foot[1] - 2],
      ],
      16,
      color,
    );
  };
  drawLeg(leftHip, leftKnee, leftFoot, -1, backLimb);
  drawLeg(rightHip, rightKnee, rightFoot, 1, bodyColor);

  // Chunky torso
  limb([hip, shoulderCenter], 52, bodyColor);

  // Head + eyes looking slightly toward the step on the right
  c.fillStyle = bodyColor;
  c.beginPath();
  c.arc(head[0], head[1], 30, 0, Math.PI * 2);
  c.fill();

  c.fillStyle = '#17130f';
  for (const ex of [-7, 11]) {
    c.beginPath();
    c.ellipse(head[0] + ex, head[1] - 2, 4.2, 6.8, 0, 0, Math.PI * 2);
    c.fill();
  }

  c.restore();
}

export default defineWord({
  name: 'Weight shift',
  summary: 'Hips move over the support foot',
  meaning:
    'Before lifting a foot to step or kick, a character moves their hips and center of mass over the planted support foot. Shifting weight first makes steps, swings, and stances feel grounded instead of defying gravity.',
  ask: 'Add weight shift before lifting a foot: move the hips sideways directly over the planted support foot first, then transfer mass smoothly onto the landing foot instead of keeping hips centered in mid-air.',
  right: [
    'Hips slide over the planted foot before the other foot lifts',
    'Center of mass stays aligned above whichever foot supports the body',
  ],
  wrong: [
    'Lifting a leg while hips stay centered over empty air',
    'Tilting the whole body into a turn (that is banking) or bending legs to match uneven ground (that is foot placement)',
  ],
  searches:
    'balance center mass hips grounded heavy gravity planted support foot step stance martial arts kick transfer weightless hovering uneven awkward walk cycle',
  confusedWith: ['foot-placement', 'banking'],
  order: 52,
  picture: {
    kind: 'motion',
    background: '#465868',
    loop: 3.2,
    still: 1.24,
    frames: [0.15, 0.72, 1.24, 1.66, 2.42],
    draw(pen, time, on) {
      const { c, floor } = pen;
      floor(ground);

      // Raised stone step block on the right (identical in both versions)
      c.save();
      c.fillStyle = '#25303a';
      c.fillRect(blockX, blockTop, blockW, ground - blockTop + 4);
      c.fillStyle = '#8fa6b8';
      c.fillRect(blockX, blockTop, blockW, 7);
      c.restore();

      const current = poseAt(time, on);

      // Faint pre-shift ghost pose when weight shift is on so the sideways move reads when paused
      if (on && current.shiftAmount > 0.12) {
        const ghostTime = current.shiftDir < 0 ? 0.15 : 1.24;
        drawFrontFigure(pen, poseAt(ghostTime, true), 0.18);
      }

      // Main character
      drawFrontFigure(pen, current, 1);

      // Vertical plumb line + center-of-mass hip marker (drawn in both versions so balance alignment is unmistakable)
      const [hx, hy] = current.hip;
      const surfaceY = hx >= blockX ? blockTop : ground;

      c.save();
      // Dashed vertical plumb line straight down from center of mass to surface
      c.strokeStyle = '#ffffffcc';
      c.lineWidth = 4;
      c.lineCap = 'round';
      c.setLineDash([9, 9]);
      c.beginPath();
      c.moveTo(hx, hy + 14);
      c.lineTo(hx, surfaceY - 8);
      c.stroke();
      c.setLineDash([]);

      // Ground contact target where the plumb line lands
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(hx, surfaceY, 7, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#17130f';
      c.lineWidth = 2.5;
      c.stroke();

      // Center-of-mass marker dot on the hips
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(hx, hy, 10, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#17130f';
      c.lineWidth = 3.5;
      c.stroke();

      // Subtle horizontal shift arrow above the hips when weight shift is active
      if (on && current.shiftAmount > 0.15) {
        const originX = current.shiftDir < 0 ? 342 : leftStart[0];
        const rawDelta = hx - originX;
        const clampedDelta = Math.sign(rawDelta) * Math.min(Math.abs(rawDelta), 108);
        const startX = hx - clampedDelta + Math.sign(rawDelta) * 8;
        const endX = hx - Math.sign(rawDelta) * 18;
        const arrowY = hy;

        if (Math.abs(endX - startX) > 16) {
          const dir = Math.sign(rawDelta);
          c.strokeStyle = '#17130f99';
          c.lineWidth = 8.5;
          c.beginPath();
          c.moveTo(startX, arrowY);
          c.lineTo(endX, arrowY);
          c.stroke();

          c.strokeStyle = '#ffffff';
          c.fillStyle = '#ffffff';
          c.lineWidth = 4.5;
          c.beginPath();
          c.moveTo(startX, arrowY);
          c.lineTo(endX, arrowY);
          c.stroke();

          c.beginPath();
          c.moveTo(endX + dir * 11, arrowY);
          c.lineTo(endX - dir * 5, arrowY - 9);
          c.lineTo(endX - dir * 5, arrowY + 9);
          c.closePath();
          c.fill();
        }
      }

      c.restore();
    },
  },
});
