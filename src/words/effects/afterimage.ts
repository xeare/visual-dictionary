import { defineWord } from '../../dictionary/word';
import { joint, type Pose } from '../../pictures/figure';

type Point = [x: number, y: number];

const floorY = 442;
const scale = 0.74;
const [startX, endX] = [96, 656];
const [dashStart, dashEnd] = [0.34, 0.78];
const spawnTimes = [0.375, 0.465, 0.555, 0.645] as const;
const ghostLife = 0.5;

const readyPose: Pose = {
  hip: [0, -118],
  lean: 0.14,
  feet: [
    [26, -10],
    [-30, -10],
  ],
  hands: [
    [40, -112],
    [-34, -120],
  ],
};

const dashPose: Pose = {
  hip: [0, -126],
  lean: 0.5,
  feet: [
    [42, -36],
    [-52, -24],
  ],
  hands: [
    [-58, -136],
    [66, -150],
  ],
};

const brakePose: Pose = {
  hip: [0, -112],
  lean: -0.08,
  feet: [
    [44, -10],
    [-34, -10],
  ],
  hands: [
    [46, -122],
    [-42, -112],
  ],
};

const [bufW, bufH, ox, oy] = [280, 280, 140, 245];
let ghostBuffer: HTMLCanvasElement | null = null;

function getGhostBuffer(): CanvasRenderingContext2D {
  if (!ghostBuffer) {
    ghostBuffer = document.createElement('canvas');
    ghostBuffer.width = bufW;
    ghostBuffer.height = bufH;
  }
  return ghostBuffer.getContext('2d')!;
}

function mixPose(a: Pose, b: Pose, amount: number): Pose {
  const lerp = (u: number, v: number) => u + (v - u) * amount;
  const pt = (p: Point, q: Point): Point => [lerp(p[0], q[0]), lerp(p[1], q[1])];
  return {
    hip: pt(a.hip, b.hip),
    lean: lerp(a.lean ?? 0, b.lean ?? 0),
    feet: [pt(a.feet[0], b.feet[0]), pt(a.feet[1], b.feet[1])],
    hands: [pt(a.hands[0], b.hands[0]), pt(a.hands[1], b.hands[1])],
  };
}

function drawLimb(c: CanvasRenderingContext2D, points: Point[], width: number, color: string) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.stroke();
}

function drawRunnerShape(
  c: CanvasRenderingContext2D,
  pose: Pose,
  colors: { near: string; far: string; frontArm: string; eye?: string },
) {
  const { hip, feet, hands, lean = 0 } = pose;
  const shoulder: Point = [hip[0] + Math.sin(lean) * 74, hip[1] - Math.cos(lean) * 74];
  const head: Point = [shoulder[0] + Math.sin(lean) * 44 + 4, shoulder[1] - Math.cos(lean) * 44];
  const leg = (foot: Point, color: string) => {
    drawLimb(c, [hip, joint(hip, foot, 60, 60, 1), foot], 24, color);
    drawLimb(c, [foot, [foot[0] + 20, foot[1] + 1]], 19, color);
  };
  const arm = (hand: Point, color: string) =>
    drawLimb(c, [shoulder, joint(shoulder, hand, 46, 46, -1), hand], 19, color);

  arm(hands[1], colors.far);
  leg(feet[1], colors.far);
  drawLimb(c, [hip, shoulder], 50, colors.near);
  leg(feet[0], colors.near);
  c.fillStyle = colors.near;
  c.beginPath();
  c.arc(head[0], head[1], 34, 0, Math.PI * 2);
  c.fill();
  if (colors.eye) {
    c.fillStyle = colors.eye;
    c.beginPath();
    c.ellipse(head[0] + 17, head[1] - 3, 5, 8, 0, 0, Math.PI * 2);
    c.fill();
  }
  arm(hands[0], colors.frontArm);
}

function drawLiveRunner(c: CanvasRenderingContext2D, x: number, pose: Pose, facing: 1 | -1 = 1) {
  c.save();
  c.translate(x, floorY);
  c.scale(facing * scale, scale);
  drawRunnerShape(c, pose, {
    near: '#ffc93c',
    far: '#c98a1c',
    frontArm: '#f0b428',
    eye: '#17130f',
  });
  c.restore();
}

function drawGhostRunner(c: CanvasRenderingContext2D, x: number, pose: Pose, alpha: number, color: string) {
  const gc = getGhostBuffer();
  gc.clearRect(0, 0, bufW, bufH);
  gc.save();
  gc.translate(ox, oy);
  gc.scale(scale, scale);
  drawRunnerShape(gc, pose, { near: color, far: color, frontArm: color });
  gc.restore();

  c.save();
  c.globalAlpha = alpha;
  c.drawImage(ghostBuffer!, x - ox, floorY - oy);
  c.restore();
}

function stateAt(
  time: number,
  clamp: (v: number) => number,
  ease: (v: number) => number,
): { x: number; pose: Pose; facing: 1 | -1 } {
  // 1. Ready crouch on the left
  if (time < dashStart) {
    const anticipation = ease((time - 0.22) / (dashStart - 0.22));
    return {
      x: startX - 6 * anticipation,
      pose: mixPose(readyPose, { ...readyPose, hip: [0, -108], lean: 0.26 }, anticipation),
      facing: 1,
    };
  }

  // 2. High-speed horizontal dash left-to-right
  if (time < dashEnd) {
    const u = clamp((time - dashStart) / (dashEnd - dashStart));
    const progress = 0.65 * u + 0.35 * ease(u);
    const x = startX + (endX - startX) * progress;
    const enter = ease(u / 0.14);
    return { x, pose: mixPose(readyPose, dashPose, enter), facing: 1 };
  }

  // 3. Crisp brake and settle upright on the right
  if (time < 1.48) {
    const settle = ease((time - dashEnd) / 0.11);
    const relax = ease((time - 0.98) / 0.2);
    const pose = relax > 0 ? mixPose(brakePose, readyPose, relax) : mixPose(dashPose, brakePose, settle);
    return { x: endX, pose, facing: 1 };
  }

  // 4. Calm jog back to the left (no afterimages during normal movement)
  if (time < 2.16) {
    const u = clamp((time - 1.48) / 0.68);
    const x = endX + (startX - endX) * ease(u);
    const stride = Math.sin(u * Math.PI * 5);
    const jogPose: Pose = {
      hip: [0, -118 - Math.abs(stride) * 8],
      lean: 0.16,
      feet: [
        [stride * 38, -10 - Math.max(0, stride) * 18],
        [-stride * 38, -10 - Math.max(0, -stride) * 18],
      ],
      hands: [
        [-stride * 28 + 10, -104],
        [stride * 28 + 10, -108],
      ],
    };
    return { x, pose: jogPose, facing: -1 };
  }

  // 5. Turn back to ready stance
  return { x: startX, pose: readyPose, facing: 1 };
}

export default defineWord({
  name: 'Afterimage',
  summary: 'Fading ghost copies left behind',
  meaning:
    'During a quick dash or strike, faint tinted copies of the character stay behind at regular intervals and fade out in place. Each copy holds the pose it had at that moment, selling high speed without blurring.',
  ask: 'Add dash afterimages: spawn tinted semi-transparent copies every 60 to 90 ms that stay frozen in place and fade out over 0.3 to 0.5 seconds, not a continuous ribbon or blur.',
  right: [
    'Separate, crisp copies with clear space between them',
    'Each copy stays frozen in place and fades from oldest to newest',
    'Vanishes completely shortly after the dash stops',
  ],
  wrong: [
    'One unbroken ribbon connecting the path (that is a trail)',
    'The moving shape itself smeared softly (that is motion blur)',
    'A single stretched shape bridging start to end (that is a smear frame)',
    'Copies sliding along with the character instead of staying put',
  ],
  searches:
    'afterimages ghost ghosts clone clones echo echoes shadow shadows mirage ninja dash blink teleport sandevistan celeste megaman symphony anime speed copies silhouette fading',
  confusedWith: ['trail', 'motion-blur', 'smear-frame', 'flurry', 'blink'],
  order: 12,
  picture: {
    kind: 'motion',
    background: '#1a2f27',
    loop: 2.4,
    still: 0.745,
    frames: [0.16, 0.55, 0.745, 0.9, 1.25],
    draw({ c, floor, clamp, ease, mix }, time, on) {
      floor(floorY);

      if (on) {
        // Discrete frozen ghost silhouettes spawned at fixed 90 ms intervals during the dash
        for (const spawn of spawnTimes) {
          const age = (time - spawn) / ghostLife;
          if (age < 0 || age >= 1) continue;
          const ghost = stateAt(spawn, clamp, ease);
          const alpha = 0.84 * (1 - age) ** 1.05;
          // Shift tint from bright electric cyan (newest) to cool sky-blue (oldest)
          const r = Math.round(mix(108, 56, age));
          const g = Math.round(mix(250, 178, age));
          const b = 255;
          drawGhostRunner(c, ghost.x, ghost.pose, alpha, `rgb(${r}, ${g}, ${b})`);
        }
      }

      const live = stateAt(time, clamp, ease);
      drawLiveRunner(c, live.x, live.pose, live.facing);
    },
  },
});
