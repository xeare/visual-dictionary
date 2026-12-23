import { defineWord } from '../../dictionary/word';
import { drawFigure, walkingFeet } from '../../pictures/figure';

const [ground, stride, speed] = [430, 96, 180];
const cycleLen = stride * 2;
const zoom = 1.3;

function poseAt(time: number, on: boolean) {
  const x = 120 + time * speed;
  const walkDist = x + stride;
  const cycle = walkDist / cycleLen;
  const phase = cycle * Math.PI * 2;
  const stepped = walkingFeet(walkDist, stride);
  const feet = stepped.map(
    ({ x: at, lift }) => [at - stride, ground - 10 - lift * 38] as [number, number],
  ) as [[number, number], [number, number]];

  const hipBounce = Math.abs(Math.sin(phase)) * 5;
  const hip: [number, number] = [x, ground - 118 + hipBounce];
  const lean = 0.05;
  const shoulder: [number, number] = [hip[0] + Math.sin(lean) * 74, hip[1] - Math.cos(lean) * 74];
  const head: [number, number] = [shoulder[0] + Math.sin(lean) * 44 + 4, shoulder[1] - Math.cos(lean) * 44];

  // Primary arm swing (secondary action layered on top of the identical walk stride)
  const armPhase = -Math.cos(phase);
  const handOffset = (p: number): [number, number] => [
    Math.sin(p * 1.15) * 74 + 10,
    Math.cos(p * 1.15) * 66 + 6 - Math.max(0, p) * 26,
  ];

  const hands: [[number, number], [number, number]] = on
    ? [
        [shoulder[0] + handOffset(armPhase)[0], shoulder[1] + handOffset(armPhase)[1]],
        [shoulder[0] + handOffset(-armPhase * 0.9)[0], shoulder[1] + handOffset(-armPhase * 0.9)[1]],
      ]
    : [
        [shoulder[0] + 4, shoulder[1] + 84],
        [shoulder[0] - 8, shoulder[1] + 84],
      ];

  const capTilt = on ? -armPhase * 0.24 - 0.04 : 0;
  const capLift = on ? Math.max(0, armPhase) * 8 : 0;
  const bagTilt = on ? -Math.sin(phase - 0.4) * 0.55 - armPhase * 0.25 : 0;

  return { hip, feet, hands, lean, shoulder, head, armPhase, capTilt, capLift, bagTilt, handOffset };
}

function drawBag(c: CanvasRenderingContext2D, hand: [number, number], tilt: number, alpha = 1) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(hand[0], hand[1]);
  c.rotate(tilt);

  // Strap loop
  c.strokeStyle = '#18242b';
  c.lineWidth = 4.5;
  c.beginPath();
  c.arc(0, 12, 9, Math.PI, 0);
  c.stroke();

  // Bright teal satchel body
  c.fillStyle = '#38c7c2';
  c.strokeStyle = '#18242b';
  c.lineWidth = 3.5;
  c.beginPath();
  c.roundRect(-18, 14, 36, 30, 8);
  c.fill();
  c.stroke();

  // Flap and brass clasp
  c.fillStyle = '#249e9a';
  c.beginPath();
  c.roundRect(-18, 14, 36, 13, [8, 8, 5, 5]);
  c.fill();
  c.fillStyle = '#ffe27a';
  c.beginPath();
  c.arc(0, 26, 3.8, 0, Math.PI * 2);
  c.fill();

  c.restore();
}

function drawCap(c: CanvasRenderingContext2D, head: [number, number], tilt: number, lift: number, alpha = 1) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(head[0], head[1] - 12 - lift);
  c.rotate(tilt);

  // Cap dome
  c.fillStyle = '#ff5a52';
  c.strokeStyle = '#17130f';
  c.lineWidth = 3.5;
  c.beginPath();
  c.arc(0, 0, 34, Math.PI * 1.06, Math.PI * 1.97);
  c.closePath();
  c.fill();
  c.stroke();

  // Visor brim pointing right
  c.fillStyle = '#d93d36';
  c.beginPath();
  c.moveTo(16, -5);
  c.quadraticCurveTo(44, -8, 52, 2);
  c.quadraticCurveTo(38, 7, 12, 3);
  c.closePath();
  c.fill();
  c.stroke();

  // Top button
  c.fillStyle = '#ffe27a';
  c.beginPath();
  c.arc(-2, -34, 4.5, 0, Math.PI * 2);
  c.fill();

  c.restore();
}

export default defineWord({
  name: 'Secondary action',
  summary: 'Smaller gesture enriches the main move',
  meaning:
    'A smaller supporting motion layered on top of a main action, like pumping arms, nodding a head, or swinging a bag while walking. It adds personality and life without stealing focus from the primary move.',
  ask: 'Add secondary action: layer 1 or 2 supporting gestures like pumping arms, a bobbing head, or a swinging prop in rhythm with the main move, without stealing focus from the primary action.',
  right: [
    'Supporting gestures reinforce the main action and give it personality',
    'The primary move stays clear while extra motion adds life',
  ],
  wrong: [
    'Upper body, arms and props stay frozen like a stiff mannequin',
    'Extra gestures are so loud they distract from the main move',
    'Pulling back before moving (that is anticipation) or leaning into a turn (that is banking)',
  ],
  searches:
    'supporting gesture personality overlapping lively robotic stiff extra motion disney character alive arms head bob walk cycle mannequin lifeless accent',
  confusedWith: ['anticipation', 'banking', 'overlapping-action', 'idle-break'],
  order: 42,
  picture: {
    kind: 'motion',
    background: '#5a352a',
    loop: (cycleLen * 3) / speed,
    still: 1.47,
    frames: [0.4, 0.67, 0.93, 1.2, 1.47],
    draw(pen, time, on) {
      const { c, floor } = pen;
      floor(ground);

      // The view walks along with them, close up, so three full strides loop without a jump
      c.save();
      c.translate(380, ground);
      c.scale(zoom, zoom);
      c.translate(-120 - time * speed, -ground);

      // Even floor tick marks so identical walking speed and stride are unmistakable
      for (let i = -8; i < 20; i++) {
        c.fillStyle = '#ffffff30';
        c.fillRect(i * 72 + 18, ground, 5, 20);
      }

      const pose = poseAt(time, on);

      // Faint swing-arc traces when secondary action is on, so the supporting motion reads when paused
      if (on) {
        c.save();
        // Curved arm & bag swing path around the shoulder (shifted down slightly to trace the swinging bag cleanly)
        const arcPoint = (p: number): [number, number] => {
          const [ox, oy] = pose.handOffset(p);
          return [pose.shoulder[0] + ox * 1.08, pose.shoulder[1] + oy + 22];
        };
        c.strokeStyle = '#ffffffa0';
        c.lineWidth = 5.5;
        c.lineCap = 'round';
        c.setLineDash([10, 9]);
        c.beginPath();
        for (let i = 0; i <= 20; i++) {
          const p = -1 + (i / 20) * 2;
          const [px, py] = arcPoint(p);
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.stroke();
        c.setLineDash([]);

        // Small arrowheads at both ends of the swing arc
        for (const endP of [-1, 1] as const) {
          const [tx, ty] = arcPoint(endP);
          const [px, py] = arcPoint(endP * 0.88);
          const ang = Math.atan2(ty - py, tx - px);
          c.fillStyle = '#ffffffcc';
          c.beginPath();
          c.moveTo(tx + Math.cos(ang) * 5, ty + Math.sin(ang) * 5);
          c.lineTo(tx + Math.cos(ang + 2.5) * 15, ty + Math.sin(ang + 2.5) * 15);
          c.lineTo(tx + Math.cos(ang - 2.5) * 15, ty + Math.sin(ang - 2.5) * 15);
          c.closePath();
          c.fill();
        }

        // Faint ghost bag along the trailing side of the current swing
        const past = poseAt(time - 0.14, true);
        drawBag(
          c,
          [
            pose.shoulder[0] + (past.hands[0][0] - past.shoulder[0]),
            pose.shoulder[1] + (past.hands[0][1] - past.shoulder[1]),
          ],
          past.bagTilt,
          0.28,
        );

        // Small curved bob-arc above the cap visor
        c.strokeStyle = '#ffffffb0';
        c.lineWidth = 4.5;
        c.beginPath();
        c.arc(pose.head[0] + 4, pose.head[1] - 14, 60, -0.62, 0.24);
        c.stroke();
        for (const [tipA, dir] of [
          [-0.62, -1],
          [0.24, 1],
        ] as const) {
          const tx = pose.head[0] + 4 + Math.cos(tipA) * 60;
          const ty = pose.head[1] - 14 + Math.sin(tipA) * 60;
          const tang = tipA + dir * (Math.PI / 2);
          c.fillStyle = '#ffffffcc';
          c.beginPath();
          c.moveTo(tx, ty);
          c.lineTo(tx + Math.cos(tang + 2.5) * 12, ty + Math.sin(tang + 2.5) * 12);
          c.lineTo(tx + Math.cos(tang - 2.5) * 12, ty + Math.sin(tang - 2.5) * 12);
          c.closePath();
          c.fill();
        }
        c.restore();
      }

      drawFigure(pen, {
        hip: pose.hip,
        feet: pose.feet,
        hands: pose.hands,
        lean: pose.lean,
      });

      drawCap(c, pose.head, pose.capTilt, pose.capLift);
      drawBag(c, pose.hands[0], pose.bagTilt);
      c.restore();
    },
  },
});
