import { defineWord } from '../../dictionary/word';
import { drawFigure, type Pose } from '../../pictures/figure';

type Point = [x: number, number];

interface HeroPose extends Pose {
  swordAngle: number;
}

const floorY = 446;

const startPose: HeroPose = {
  hip: [348, 358],
  feet: [
    [406, 435],
    [292, 435],
  ],
  hands: [
    [320, 326],
    [426, 304],
  ],
  lean: 0.38,
  swordAngle: -3.82,
};

const peakPose: HeroPose = {
  hip: [388, 336],
  feet: [
    [458, 435],
    [310, 435],
  ],
  hands: [
    [422, 186],
    [304, 294],
  ],
  lean: -0.14,
  swordAngle: -1.16,
};

const endPose: HeroPose = {
  hip: [372, 330],
  feet: [
    [404, 435],
    [342, 435],
  ],
  hands: [
    [412, 328],
    [346, 322],
  ],
  lean: 0.04,
  swordAngle: 0.62,
};

function lerpPoint(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function mixPose(a: HeroPose, b: HeroPose, t: number): HeroPose {
  return {
    hip: lerpPoint(a.hip, b.hip, t),
    feet: [lerpPoint(a.feet[0], b.feet[0], t), lerpPoint(a.feet[1], b.feet[1], t)],
    hands: [lerpPoint(a.hands[0], b.hands[0], t), lerpPoint(a.hands[1], b.hands[1], t)],
    lean: (a.lean ?? 0) + ((b.lean ?? 0) - (a.lean ?? 0)) * t,
    swordAngle: a.swordAngle + (b.swordAngle - a.swordAngle) * t,
  };
}

function drawSword(c: CanvasRenderingContext2D, hand: Point, angle: number, alpha = 1, glint = 0) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(hand[0], hand[1]);
  c.rotate(angle);

  // Pommel and grip
  c.fillStyle = '#5c3b1e';
  c.strokeStyle = '#17130f';
  c.lineWidth = 4;
  c.beginPath();
  c.roundRect(-24, -6, 30, 12, 5);
  c.fill();
  c.stroke();

  // Crossguard
  c.fillStyle = '#f2b830';
  c.beginPath();
  c.roundRect(4, -22, 12, 44, 5);
  c.fill();
  c.stroke();

  // Blade
  c.fillStyle = '#eef5f7';
  c.beginPath();
  c.moveTo(16, -11);
  c.lineTo(122, -7);
  c.lineTo(142, 0);
  c.lineTo(122, 7);
  c.lineTo(16, 11);
  c.closePath();
  c.fill();

  // Lower blade bevel shadow
  c.fillStyle = '#b9cbd4';
  c.beginPath();
  c.moveTo(16, 0);
  c.lineTo(142, 0);
  c.lineTo(122, 7);
  c.lineTo(16, 11);
  c.closePath();
  c.fill();

  // Blade outline
  c.beginPath();
  c.moveTo(16, -11);
  c.lineTo(122, -7);
  c.lineTo(142, 0);
  c.lineTo(122, 7);
  c.lineTo(16, 11);
  c.closePath();
  c.stroke();

  // Crisp highlight glint near tip during held pose
  if (glint > 0) {
    c.save();
    c.translate(106, -2);
    c.globalAlpha = alpha * glint;
    c.fillStyle = '#ffffff';
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? 22 : 5;
      if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
    c.restore();
  }

  c.restore();
}

function drawHoldBrackets(c: CanvasRenderingContext2D, progress: number, strength: number) {
  const [x1, y1, x2, y2] = [248, 30, 538, 444];
  const arm = 28;

  c.save();
  c.strokeStyle = `rgba(255, 250, 224, ${0.84 * strength})`;
  c.lineWidth = 4.5;
  c.lineCap = 'round';
  c.lineJoin = 'round';

  const corners: [number, number, number, number][] = [
    [x1, y1, 1, 1],
    [x2, y1, -1, 1],
    [x1, y2, 1, -1],
    [x2, y2, -1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    c.beginPath();
    c.moveTo(cx + sx * arm, cy);
    c.lineTo(cx, cy);
    c.lineTo(cx, cy + sy * arm);
    c.stroke();
  }

  // Three beat pips showing time ticking while the pose stays locked
  const beats = 3;
  const filled = Math.min(beats, Math.floor(progress * beats) + 1);
  for (let i = 0; i < beats; i++) {
    const bx = 304 + i * 26;
    const by = y1 + 22;
    const active = i < filled;
    c.fillStyle = active
      ? `rgba(255, 246, 196, ${0.95 * strength})`
      : `rgba(255, 246, 196, ${0.26 * strength})`;
    c.beginPath();
    c.arc(bx, by, active ? 6.5 : 4.8, 0, Math.PI * 2);
    c.fill();
  }

  c.restore();
}

export default defineWord({
  name: 'Held pose',
  summary: 'Pauses on one bold key pose',
  meaning:
    'The character snaps into a strong key pose and stays completely still for several beats before moving on. That deliberate pause gives your eye time to read the silhouette and feel the weight instead of rushing right past it.',
  ask: 'Add a held pose at the peak of the move: keep the character still for 4 to 8 frames (150 to 300 ms) before recovery, instead of rushing smoothly past or freezing the whole world.',
  right: [
    'One strong, readable pose locked rock-steady for several beats',
    'Crisp entry into the pose and clean release into recovery',
  ],
  wrong: [
    'Freezing the whole world on contact (that is hit stop)',
    'Stepping every pose evenly at 12 fps (that is on twos)',
    'Drifting through the peak so the hero silhouette never registers',
  ],
  searches:
    'pause pose beat freeze emphasis silhouette keyframe dramatic stasis linger timing anime hero landing flourish stop hold frames readable weight punctuation hold frame',
  confusedWith: ['hit-stop', 'on-twos', 'moving-hold'],
  order: 27,
  picture: {
    kind: 'motion',
    background: '#4e592b',
    loop: 2.2,
    still: 0.84,
    frames: [0.18, 0.52, 0.84, 1.16, 1.66],
    draw(pen, time, on) {
      const { c, floor, ease, clamp } = pen;
      floor(floorY);

      // Gentle drifting wind motes in both versions so time visibly keeps flowing
      c.save();
      c.fillStyle = 'rgba(255, 250, 224, 0.28)';
      for (const [seedX, y, speed, r] of [
        [120, 118, 95, 3.5],
        [480, 174, 115, 2.8],
        [640, 268, 82, 3.2],
        [260, 88, 70, 2.4],
      ] as const) {
        const mx = ((seedX + time * speed) % 820) - 30;
        const my = y + Math.sin(time * 3 + seedX) * 6;
        c.beginPath();
        c.arc(mx, my, r, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();

      const snapStart = 0.24;
      const snapEnd = 0.5;
      const holdEnd = 1.24;
      const releaseEndOn = 1.56;
      const releaseEndOff = 1.26;
      const resetStart = 1.82;
      const resetEnd = 2.12;

      let pose: HeroPose;
      let holding = false;
      let holdProgress = 0;

      if (time < snapStart) {
        pose = startPose;
      } else if (time < snapEnd) {
        const u = 1 - (1 - clamp((time - snapStart) / (snapEnd - snapStart))) ** 2.6;
        pose = mixPose(startPose, peakPose, u);
      } else if (on && time < holdEnd) {
        pose = peakPose;
        holding = true;
        holdProgress = clamp((time - snapEnd) / (holdEnd - snapEnd));
      } else if (on && time < releaseEndOn) {
        const u = ease(clamp((time - holdEnd) / (releaseEndOn - holdEnd)));
        pose = mixPose(peakPose, endPose, u);
      } else if (!on && time < releaseEndOff) {
        const u = ease(clamp((time - snapEnd) / (releaseEndOff - snapEnd)));
        pose = mixPose(peakPose, endPose, u);
      } else if (time < resetStart) {
        pose = endPose;
      } else if (time < resetEnd) {
        const u = ease(clamp((time - resetStart) / (resetEnd - resetStart)));
        pose = mixPose(endPose, startPose, u);
      } else {
        pose = startPose;
      }

      // Faint trace of the wind-up stance when on during snap and hold
      if (on && time >= snapStart && time < releaseEndOn) {
        const fade = time < holdEnd ? 1 : 1 - clamp((time - holdEnd) / (releaseEndOn - holdEnd));
        drawFigure(pen, startPose, 0.16 * fade);
        drawSword(c, startPose.hands[0], startPose.swordAngle, 0.16 * fade);
      }

      if (holding) {
        drawHoldBrackets(c, holdProgress, 1);
      }

      drawFigure(pen, pose);
      drawSword(c, pose.hands[0], pose.swordAngle, 1, holding ? 0.9 : 0);
    },
  },
});
