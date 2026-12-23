import { defineWord } from '../../dictionary/word';

const [impactTime, snapIn, recover] = [0.55, 0.03, 0.28];
const [pivotX, pivotY] = [380, 385];

/** Directional camera zoom pulse (0 at rest, 1 at peak impact) from time alone. */
function punchAt(time: number): number {
  const dt = time - impactTime;
  if (dt <= 0) return 0;
  if (dt < snapIn) {
    const u = dt / snapIn;
    return 1 - (1 - u) ** 3;
  }
  const r = (dt - snapIn) / recover;
  if (r >= 1) return 0;
  return (1 - r) ** 2.4;
}

export default defineWord({
  name: 'Camera punch',
  summary: 'Fast camera zoom-in on impact',
  meaning:
    'The camera snaps briefly inward toward a heavy hit, then eases smoothly back to normal framing. Unlike random screen shake, this single clean pulse makes impacts feel focused and forceful without rattling the whole view.',
  ask: 'Add a camera punch on heavy impact: zoom in 15 to 25 percent with a slight kick toward the hit, then ease smoothly back within 200 ms without random shaking.',
  right: [
    'Whole frame snaps briefly closer on impact',
    'Smooth recovery back to normal framing without jitter',
  ],
  wrong: [
    'Random multi-directional rattling (that is screen shake)',
    'Subject stays the same size while the background warps (that is dolly zoom)',
    'Camera stays zoomed in instead of snapping back',
  ],
  searches:
    'zoom punch camera kick fov pulse impact jolt snap hit slam directional push zoom-in closeup heavy beat juice',
  confusedWith: ['screen-shake', 'dolly-zoom', 'camera-kick'],
  order: 32,
  picture: {
    kind: 'motion',
    background: '#1c4a52',
    loop: 1.3,
    still: 0.58,
    frames: [0.3, 0.48, 0.58, 0.66, 1.05],
    draw({ c, width, height, block, floor, drop, clamp }, time, on) {
      const [x, y, stretch] = drop(time);
      const punch = on ? punchAt(time) : 0;
      const zoom = 1 + 0.34 * punch;
      const kickY = 12 * punch;

      // World layer: 100% identical motion in without and with; only camera zoom/kick differs
      c.save();
      c.translate(pivotX, pivotY + kickY);
      c.scale(zoom, zoom);
      c.translate(-pivotX, -pivotY);

      // Subtle background architectural bands so the camera zoom reads across the whole frame
      c.fillStyle = '#ffffff18';
      for (const [left, top, wide, tall] of [
        [52, 92, 130, 26],
        [578, 84, 132, 26],
        [92, 220, 88, 22],
        [588, 232, 96, 22],
      ] as const) {
        c.beginPath();
        c.roundRect(left, top, wide, tall, 6);
        c.fill();
      }

      floor(430);

      // Floor distance ticks so horizontal expansion during zoom is unmistakably clear
      c.fillStyle = '#ffffff1a';
      for (let tx = 80; tx <= 680; tx += 120) {
        c.fillRect(tx - 3, 430, 6, 18);
      }

      // Flanking stone pillars framing the slam zone
      c.fillStyle = '#8ec5c8';
      c.beginPath();
      c.roundRect(96, 336, 68, 94, 8);
      c.roundRect(596, 336, 68, 94, 8);
      c.fill();

      c.fillStyle = '#5c9aa0';
      c.beginPath();
      c.roundRect(108, 348, 44, 18, 4);
      c.roundRect(608, 348, 44, 18, 4);
      c.fill();

      // Heavy ground-slam dust burst (100% identical in without and with)
      const since = time - impactTime;
      if (since >= 0 && since < 0.24) {
        const p = since / 0.24;
        const alpha = (1 - p) ** 1.6;
        c.save();
        c.globalAlpha = alpha * 0.85;
        c.fillStyle = '#fff3cc';
        for (const side of [-1, 1]) {
          const dx = side * (62 + p * 86);
          const r = (1 - p * 0.55) * 18;
          c.beginPath();
          c.arc(x + dx, 426 - p * 22, r, 0, Math.PI * 2);
          c.fill();
          c.beginPath();
          c.arc(x + side * (42 + p * 54), 428 - p * 10, r * 0.72, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      }

      block(x, y, { size: 120, stretch });
      c.restore();

      // Subtle camera viewfinder corner brackets (identical in without and with)
      const margin = 26;
      const arm = 32;
      c.save();
      c.strokeStyle = 'rgba(255,255,255,0.52)';
      c.lineWidth = 4.5;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      for (const [cx, cy, sx, sy] of [
        [margin, margin, 1, 1],
        [width - margin, margin, -1, 1],
        [margin, height - margin, 1, -1],
        [width - margin, height - margin, -1, -1],
      ] as const) {
        c.beginPath();
        c.moveTo(cx + sx * arm, cy);
        c.lineTo(cx, cy);
        c.lineTo(cx, cy + sy * arm);
        c.stroke();
      }
      c.restore();

      // Pause-readable zoom-punch guides when punch is active
      if (!on || punch <= 0.04) return;
      const guideAlpha = clamp(punch * 1.35);

      // Dashed inner frame showing the punched-in camera crop
      const insetX = margin + 94 * punch;
      const insetY = margin + 64 * punch;
      c.save();
      c.globalAlpha = 0.62 * guideAlpha;
      c.strokeStyle = '#ffffff';
      c.lineWidth = 4;
      c.setLineDash([12, 10]);
      c.strokeRect(insetX, insetY, width - insetX * 2, height - insetY * 2);
      c.restore();

      // Four crisp inward-pointing diagonal arrows from the 1.0x corners into the punched frame
      c.save();
      c.globalAlpha = 0.94 * guideAlpha;
      c.strokeStyle = '#ffffff';
      c.fillStyle = '#ffffff';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      for (const [ox, oy, ix, iy] of [
        [margin + 10, margin + 10, insetX - 8, insetY - 8],
        [width - margin - 10, margin + 10, width - insetX + 8, insetY - 8],
        [margin + 10, height - margin - 10, insetX - 8, height - insetY + 8],
        [width - margin - 10, height - margin - 10, width - insetX + 8, height - insetY + 8],
      ] as const) {
        const dx = ix - ox;
        const dy = iy - oy;
        const dist = Math.hypot(dx, dy);
        if (dist < 14) continue;
        const angle = Math.atan2(dy, dx);
        const head = Math.min(18, dist * 0.55);
        c.beginPath();
        c.moveTo(ox, oy);
        c.lineTo(ix - Math.cos(angle) * 6, iy - Math.sin(angle) * 6);
        c.stroke();

        c.beginPath();
        c.moveTo(ix, iy);
        c.lineTo(ix - Math.cos(angle - 0.55) * head, iy - Math.sin(angle - 0.55) * head);
        c.lineTo(ix - Math.cos(angle + 0.55) * head, iy - Math.sin(angle + 0.55) * head);
        c.closePath();
        c.fill();
      }
      c.restore();
    },
  },
});
