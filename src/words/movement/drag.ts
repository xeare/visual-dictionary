import { defineWord } from '../../dictionary/word';

const [ground, size, xStart, xEnd] = [418, 104, 134, 626];
const [dashStart, dashDuration] = [0.25, 1.2];
const [returnStart, returnDuration] = [1.85, 0.65];
const plumeLen = 228;

/** Horizontal position and signed normalized speed (-1..1) at a given time. */
function motionAt(time: number): { x: number; speed: number } {
  if (time < dashStart) return { x: xStart, speed: 0 };
  if (time <= dashStart + dashDuration) {
    const u = (time - dashStart) / dashDuration;
    const pos = 0.5 - 0.5 * Math.cos(Math.PI * u);
    const speed = Math.sin(Math.PI * u);
    return { x: xStart + (xEnd - xStart) * pos, speed };
  }
  if (time < returnStart) return { x: xEnd, speed: 0 };
  if (time <= returnStart + returnDuration) {
    const u = (time - returnStart) / returnDuration;
    const pos = 0.5 - 0.5 * Math.cos(Math.PI * u);
    const speed = -Math.sin(Math.PI * u);
    return { x: xEnd + (xStart - xEnd) * pos, speed };
  }
  return { x: xStart, speed: 0 };
}

/** Spine points of the flexible plume, preserving arc length while bending opposite to motion. */
function plumePoints(
  baseX: number,
  baseY: number,
  bend: number,
  steps = 28,
): { pts: [number, number][]; tip: [number, number] } {
  const ds = plumeLen / steps;
  const pts: [number, number][] = [[baseX, baseY]];
  let px = baseX;
  let py = baseY;
  for (let i = 1; i <= steps; i++) {
    const s = i / steps;
    const angle = -Math.PI / 2 - bend * 1.48 * s ** 0.85;
    px += Math.cos(angle) * ds;
    py += Math.sin(angle) * ds;
    pts.push([px, py]);
  }
  return { pts, tip: [px, py] };
}

/** Draws the tapered coral plume along its spine. */
function drawPlume(
  c: CanvasRenderingContext2D,
  plume: { pts: [number, number][]; tip: [number, number] },
  alpha = 1,
): void {
  const { pts, tip } = plume;
  const n = pts.length - 1;
  const left: [number, number][] = [];
  const right: [number, number][] = [];

  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const [x, y] = pts[i]!;
    const [x0, y0] = pts[Math.max(0, i - 1)]!;
    const [x1, y1] = pts[Math.min(n, i + 1)]!;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    // Slight swell near lower-middle, tapering smoothly to a soft tip
    const halfW = (13.5 + 4.5 * Math.sin(Math.PI * t ** 0.7)) * (1 - 0.72 * t ** 1.35);
    left.push([x + nx * halfW, y + ny * halfW]);
    right.push([x - nx * halfW, y - ny * halfW]);
  }

  c.save();
  c.globalAlpha = alpha;

  // Main coral plume silhouette
  const firstLeft = left[0]!;
  c.fillStyle = '#ff6355';
  c.beginPath();
  c.moveTo(firstLeft[0], firstLeft[1]);
  for (const [lx, ly] of left) c.lineTo(lx, ly);
  for (let i = n; i >= 0; i--) {
    const [rx, ry] = right[i]!;
    c.lineTo(rx, ry);
  }
  c.closePath();
  c.fill();

  // Rounded tip cap so the end never looks clipped
  c.beginPath();
  c.arc(tip[0], tip[1], 4.5, 0, Math.PI * 2);
  c.fill();

  // Bright center quill highlight along the spine
  const base = pts[0]!;
  c.strokeStyle = '#ffb4a2';
  c.lineWidth = 4;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(base[0], base[1]);
  for (const [sx, sy] of pts) c.lineTo(sx, sy);
  c.stroke();

  // Small dark mount collar on top of the block
  c.fillStyle = '#d9483b';
  c.beginPath();
  c.roundRect(base[0] - 16, base[1] - 7, 32, 12, 5);
  c.fill();

  c.restore();
}

export default defineWord({
  name: 'Drag',
  summary: 'Flexible tips bend back in motion',
  meaning:
    'As a body accelerates and moves fast, loose tips like capes, hair, ears, or tails bend backward against the air and lag behind. They straighten up again as the body slows, selling speed and flexibility.',
  ask: 'Add drag during motion: bend flexible tips like hair, capes, or tails 30 to 70 degrees backward proportional to speed, straightening smoothly on deceleration rather than staying rigid or swinging forward after stopping.',
  right: [
    'Flexible parts curve backward while the body moves fast',
    'Bend increases with speed and straightens smoothly when slowing',
  ],
  wrong: [
    'Hair, capes, or ears staying stiffly upright like plastic sticks',
    'Loose tips swinging forward after a stop (that is follow-through)',
    'The whole body stretching instead of the tips (that is squash and stretch)',
  ],
  searches:
    'lag overlapping action bend flexible hair tail ears cape scarf ribbon stiff rigid wind air resistance aerodynamic secondary trail trailing plume antenna spring bones jiggle motion',
  confusedWith: ['follow-through', 'squash-and-stretch', 'spring-motion', 'overlapping-action'],
  order: 42,
  picture: {
    kind: 'motion',
    background: '#2c2552',
    loop: 2.6,
    still: 0.85,
    frames: [0.1, 0.5, 0.85, 1.2, 1.6],
    draw({ c, block, floor }, time, on) {
      floor(ground);

      // Horizontal travel track guide inside the floor band (identical in both versions)
      const trackY = 468;
      c.save();
      c.strokeStyle = '#ffffffcc';
      c.fillStyle = '#ffffffcc';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(xStart, trackY);
      c.lineTo(xEnd - 18, trackY);
      c.stroke();

      // Rightward arrowhead
      c.beginPath();
      c.moveTo(xEnd + 4, trackY);
      c.lineTo(xEnd - 24, trackY - 14);
      c.lineTo(xEnd - 24, trackY + 14);
      c.closePath();
      c.fill();

      // Start and end ground ticks
      for (const tx of [xStart, xEnd]) {
        c.beginPath();
        c.arc(tx, ground, 6, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();

      const cur = motionAt(time);
      const baseY = ground - size + 3;

      // Faint trailing ghost from slightly earlier so motion reads even when paused
      for (const [dt, alpha] of [
        [0.22, 0.13],
        [0.11, 0.23],
      ] as const) {
        const past = motionAt(time - dt);
        if (Math.abs(past.x - cur.x) > 12) {
          drawPlume(c, plumePoints(past.x, baseY, on ? past.speed : 0), alpha);
          block(past.x, ground, { size, alpha });
        }
      }

      // When drag is on and moving, show faint upright reference + curved bend arrow so it reads when paused
      const mag = Math.abs(cur.speed);
      if (on && mag > 0.12) {
        const dir = Math.sign(cur.speed); // +1 moving right (plume bends left)
        const { tip } = plumePoints(cur.x, baseY, cur.speed);
        const [tipX, tipY] = tip;
        const refTopY = baseY - plumeLen;

        c.save();
        c.globalAlpha = Math.min(1, (mag - 0.12) / 0.25);

        // Dashed upright line where a rigid plume would stay
        c.strokeStyle = '#ffffff88';
        c.lineWidth = 4;
        c.lineCap = 'round';
        c.setLineDash([9, 9]);
        c.beginPath();
        c.moveTo(cur.x, baseY - 12);
        c.lineTo(cur.x, refTopY);
        c.stroke();
        c.setLineDash([]);

        // Curved white arrow sweeping from upright top toward the bent tip
        const endX = tipX + dir * 20;
        const endY = tipY - 14;
        const ctrlX = (cur.x + endX) * 0.5 - dir * 18;
        const ctrlY = Math.min(refTopY, endY) - 10;

        c.strokeStyle = '#ffffffdd';
        c.fillStyle = '#ffffffdd';
        c.lineWidth = 5.5;
        c.beginPath();
        c.moveTo(cur.x - dir * 12, refTopY + 6);
        c.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
        c.stroke();

        // Arrowhead tangent at the end of the quadratic curve
        const tdx = endX - ctrlX;
        const tdy = endY - ctrlY;
        const tAng = Math.atan2(tdy, tdx);
        c.beginPath();
        c.moveTo(endX + Math.cos(tAng) * 4, endY + Math.sin(tAng) * 4);
        c.lineTo(endX + Math.cos(tAng + 2.55) * 18, endY + Math.sin(tAng + 2.55) * 18);
        c.lineTo(endX + Math.cos(tAng - 2.55) * 18, endY + Math.sin(tAng - 2.55) * 18);
        c.closePath();
        c.fill();

        c.restore();
      }

      // Active plume and yellow block (block pose is 100% identical in without and with)
      drawPlume(c, plumePoints(cur.x, baseY, on ? cur.speed : 0));
      block(cur.x, ground, { size });
    },
  },
});
