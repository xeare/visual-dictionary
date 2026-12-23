import { defineWord } from '../../dictionary/word';

const [ground, size, xStart, xTurn] = [384, 122, 148, 602];
const [moveStart, moveDuration] = [0.24, 1.88];
const [maxTilt, cornerRadius] = [0.62, 16];

/** Horizontal position and natural bank angle (radians, + leans right, - leans left) at a given time. */
function stateAt(time: number): { x: number; tilt: number; moving: number } {
  const u = (time - moveStart) / moveDuration;
  if (u <= 0 || u >= 1) return { x: xStart, tilt: 0, moving: 0 };

  const phase = Math.PI * u;
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  const pos = s ** 3;
  const vel = 3 * Math.PI * s * s * c;
  const acc = 3 * Math.PI * Math.PI * s * (3 * c * c - 1);

  const rawTilt = 0.027 * acc + 0.1 * vel;
  const tilt = maxTilt * Math.tanh(rawTilt / maxTilt);
  const fade = Math.min(1, u / 0.08, (1 - u) / 0.08);
  return { x: xStart + (xTurn - xStart) * pos, tilt, moving: fade };
}

export default defineWord({
  name: 'Banking',
  summary: 'Leans inward into turns',
  meaning:
    'Characters, vehicles and ships tilt into turns and acceleration, just like a runner or bike leaning into a corner. Without it, sharp direction changes look stiff and weightless, like a board-game piece sliding upright on rails.',
  ask: 'Add banking: tilt the body 15 to 30 degrees inward into turns and acceleration, scaled by lateral force, and level back upright when cruising or stopped instead of staying stiffly vertical.',
  right: [
    'Tilts smoothly inward into every turn and quick start',
    'Angle grows with sharper turns and returns upright at rest',
  ],
  wrong: [
    'Sliding around corners stiffly upright like a chess piece',
    'Leaning the wrong way, outward instead of into the turn',
    'Pulling back before moving (that is anticipation) or swinging past the stop (that is overshoot)',
  ],
  searches:
    'bank lean leaning tilt tilting roll carves carving turn turns corner cornering strafe pivot weight inertia centrifugal stiff upright rails bike ship airplane racing rigid robotic',
  confusedWith: ['anticipation', 'overshoot', 'follow-through', 'secondary-action', 'weight-shift', 'lean'],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#376626',
    loop: 2.6,
    still: 1.18,
    frames: [0.1, 0.7, 1.18, 1.5, 2.38],
    draw({ c, block, floor }, time, on) {
      floor(ground);

      // Hairpin turnaround path guide inside the floor band (identical in both versions)
      const [topY, botY, turnR] = [424, 476, 26];
      const midY = (topY + botY) / 2;
      c.save();
      c.strokeStyle = '#ffffffdc';
      c.fillStyle = '#ffffffdc';
      c.lineWidth = 7.5;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(xStart, topY);
      c.lineTo(xTurn, topY);
      c.arc(xTurn, midY, turnR, -Math.PI / 2, Math.PI / 2);
      c.lineTo(xStart + 16, botY);
      c.stroke();

      // Outgoing right arrow along the top leg
      c.beginPath();
      c.moveTo(396, topY);
      c.lineTo(372, topY - 13);
      c.lineTo(372, topY + 13);
      c.closePath();
      c.fill();

      // Return left arrowhead at the end of the U-turn path
      c.beginPath();
      c.moveTo(xStart - 6, botY);
      c.lineTo(xStart + 22, botY - 14);
      c.lineTo(xStart + 22, botY + 14);
      c.closePath();
      c.fill();

      // Ground turnaround anchor dots
      for (const tx of [xStart, xTurn]) {
        c.beginPath();
        c.arc(tx, ground, 6.5, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();

      const liftFor = (angle: number) => {
        const a = Math.abs(angle);
        return (size / 2 - cornerRadius) * Math.sin(a) + cornerRadius * (1 - Math.cos(a));
      };

      const drawTiltedBlock = (x: number, angle: number, alpha = 1) => {
        c.save();
        c.translate(x, ground - liftFor(angle));
        c.rotate(angle);
        block(0, 0, { size, alpha });
        c.restore();
      };

      const current = stateAt(time);
      const activeTilt = on ? current.tilt : 0;

      // Faint trailing ghosts from just before the current moment so motion and tilt read when paused
      for (const [dt, alpha] of [
        [0.26, 0.14],
        [0.13, 0.25],
      ] as const) {
        const past = stateAt(time - dt);
        if (Math.abs(past.x - current.x) > 10) {
          drawTiltedBlock(past.x, on ? past.tilt : 0, alpha);
        }
      }

      // Vertical plumb line and (when banking is on) curved bank-angle arc
      if (current.moving > 0.05) {
        const vx = current.x;
        const vy = ground - liftFor(activeTilt);

        c.save();
        c.globalAlpha = current.moving;

        // Vertical dashed reference line straight up from the block's base
        c.strokeStyle = '#ffffff99';
        c.lineWidth = 4.5;
        c.lineCap = 'round';
        c.setLineDash([10, 10]);
        c.beginPath();
        c.moveTo(vx, ground);
        c.lineTo(vx, 108);
        c.stroke();

        if (on && Math.abs(activeTilt) > 0.05) {
          const arcR = 206;
          const rayLen = 252;
          const startA = -Math.PI / 2;
          const endA = startA + activeTilt;
          const anticlockwise = activeTilt < 0;
          const dir = anticlockwise ? -1 : 1;

          // Translucent angle wedge between vertical and banked axis
          c.setLineDash([]);
          c.fillStyle = '#ffffff2a';
          c.beginPath();
          c.moveTo(vx, vy);
          c.arc(vx, vy, arcR, startA, endA, anticlockwise);
          c.closePath();
          c.fill();

          // Matching dashed centerline along the banked axis
          c.strokeStyle = '#ffffffbb';
          c.lineWidth = 4.5;
          c.setLineDash([10, 10]);
          c.beginPath();
          c.moveTo(vx, vy);
          c.lineTo(vx + Math.cos(endA) * rayLen, vy + Math.sin(endA) * rayLen);
          c.stroke();
          c.setLineDash([]);

          // Bold curved angle arc stopping just shy of the arrowhead tip so it meets the ray cleanly
          const headBack = 0.075 * dir;
          const arcEnd = Math.abs(activeTilt) > 0.14 ? endA - headBack : endA;
          c.strokeStyle = '#ffffff';
          c.lineWidth = 7.5;
          c.beginPath();
          c.arc(vx, vy, arcR, startA, arcEnd, anticlockwise);
          c.stroke();

          // Crisp arrowhead pointing cleanly into the banked axis
          const tipX = vx + Math.cos(endA) * arcR;
          const tipY = vy + Math.sin(endA) * arcR;
          const tangent = endA + dir * (Math.PI / 2);
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.moveTo(tipX, tipY);
          c.lineTo(tipX + Math.cos(tangent + 2.55) * 20, tipY + Math.sin(tangent + 2.55) * 20);
          c.lineTo(tipX + Math.cos(tangent - 2.55) * 20, tipY + Math.sin(tangent - 2.55) * 20);
          c.closePath();
          c.fill();
        }
        c.restore();
      }

      // Active yellow block
      drawTiltedBlock(current.x, activeTilt);
    },
  },
});
