import { defineWord } from '../../dictionary/word';

const cx = 380;
const cy = 248;
const fireStart = 0.36;
const impact = 0.48;
const hitDuration = 0.24;

function drawRange(c: CanvasRenderingContext2D) {
  // Subtle sky-to-horizon gradient over the olive-drab range background
  const sky = c.createLinearGradient(0, 0, 0, 350);
  sky.addColorStop(0, '#3e472a');
  sky.addColorStop(1, '#55613b');
  c.fillStyle = sky;
  c.fillRect(-900, -900, 3000, 1255);

  // Distant shooting-range berm
  c.fillStyle = '#394127';
  c.beginPath();
  c.moveTo(0, 355);
  c.lineTo(0, 290);
  c.lineTo(190, 276);
  c.lineTo(570, 276);
  c.lineTo(760, 292);
  c.lineTo(760, 355);
  c.closePath();
  c.fill();

  // Range floor slab
  c.fillStyle = '#2d331f';
  c.fillRect(-900, 355, 3000, 900);

  // Subtle perspective lane lines converging toward the target
  c.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  c.lineWidth = 2;
  for (const offset of [-320, -170, 170, 320]) {
    c.beginPath();
    c.moveTo(cx + offset * 0.28, 355);
    c.lineTo(cx + offset * 1.45, 520);
    c.stroke();
  }
}

function drawTarget(c: CanvasRenderingContext2D) {
  // Target stand post
  c.fillStyle = '#1b1f22';
  c.fillRect(cx - 10, 344, 20, 44);
  c.fillStyle = '#23282c';
  c.beginPath();
  c.roundRect(cx - 44, 382, 88, 12, 4);
  c.fill();

  // Dark tactical shooting-range silhouette centered behind the crosshair
  c.save();
  c.translate(cx, 350);

  // Torso & shoulders
  c.fillStyle = '#1d2228';
  c.strokeStyle = '#6c7a86';
  c.lineWidth = 3.5;
  c.beginPath();
  c.moveTo(-66, 0);
  c.lineTo(-66, -108);
  c.quadraticCurveTo(-66, -134, -36, -138);
  c.lineTo(-22, -142);
  c.lineTo(-26, -152);
  c.quadraticCurveTo(-30, -196, 0, -196);
  c.quadraticCurveTo(30, -196, 26, -152);
  c.lineTo(22, -142);
  c.lineTo(36, -138);
  c.quadraticCurveTo(66, -134, 66, -108);
  c.lineTo(66, 0);
  c.closePath();
  c.fill();
  c.stroke();

  // Subtle range scoring rings on chest (centered at cy = 248 -> local y = -102)
  c.strokeStyle = 'rgba(210, 224, 232, 0.22)';
  c.lineWidth = 2;
  for (const r of [46, 28]) {
    c.beginPath();
    c.arc(0, -102, r, 0, Math.PI * 2);
    c.stroke();
  }

  c.restore();
}

function drawWeaponAndTracer(
  c: CanvasRenderingContext2D,
  time: number,
  mix: (a: number, b: number, t: number) => number,
) {
  const muzzleX = 594;
  const muzzleY = 420;

  // Bullet tracer streak flying from muzzle to crosshair center
  if (time >= fireStart && time <= impact + 0.03) {
    const u = Math.min(1, (time - fireStart) / (impact - fireStart));
    const headX = mix(muzzleX, cx, u);
    const headY = mix(muzzleY, cy, u);
    const tailU = Math.max(0, u - 0.55);
    const tailX = mix(muzzleX, cx, tailU);
    const tailY = mix(muzzleY, cy, tailU);
    const fade = time > impact ? Math.max(0, 1 - (time - impact) / 0.03) : 1;

    const grad = c.createLinearGradient(tailX, tailY, headX, headY);
    grad.addColorStop(0, 'rgba(255, 220, 120, 0)');
    grad.addColorStop(1, `rgba(255, 242, 185, ${0.95 * fade})`);
    c.strokeStyle = grad;
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(tailX, tailY);
    c.lineTo(headX, headY);
    c.stroke();
  }

  // Tiny neutral impact spark on target (identical in both versions so shot visibly hits)
  if (time >= impact && time < impact + 0.07) {
    const s = 1 - (time - impact) / 0.07;
    c.save();
    c.globalAlpha = s * 0.85;
    c.fillStyle = '#ffe599';
    c.beginPath();
    c.arc(cx, cy, 7 * s + 2, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  // Brief muzzle flash at barrel tip when firing
  if (time >= fireStart && time < fireStart + 0.085) {
    const m = 1 - (time - fireStart) / 0.085;
    c.save();
    c.translate(muzzleX, muzzleY);
    c.globalAlpha = Math.min(1, m * 1.25);
    c.fillStyle = '#ffae33';
    c.beginPath();
    c.arc(0, 0, 28 * m + 10, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fff9e0';
    c.beginPath();
    c.arc(0, 0, 14 * m + 5, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  // First-person weapon barrel silhouette in bottom-right corner
  c.save();
  c.fillStyle = '#1c2024';
  c.beginPath();
  c.moveTo(588, 412);
  c.lineTo(618, 404);
  c.lineTo(760, 466);
  c.lineTo(760, 520);
  c.lineTo(652, 520);
  c.lineTo(576, 434);
  c.closePath();
  c.fill();

  // Top rail highlight
  c.strokeStyle = '#47515a';
  c.lineWidth = 4;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(596, 414);
  c.lineTo(748, 478);
  c.stroke();
  c.restore();
}

function drawCrosshair(c: CanvasRenderingContext2D) {
  const inner = 16;
  const outer = 40;
  const arms: [number, number, number, number][] = [
    [cx - outer, cy, cx - inner, cy],
    [cx + inner, cy, cx + outer, cy],
    [cx, cy - outer, cx, cy - inner],
    [cx, cy + inner, cx, cy + outer],
  ];

  c.save();
  c.lineCap = 'round';

  // Dark outline for crisp contrast on any background
  c.strokeStyle = 'rgba(12, 16, 18, 0.85)';
  c.lineWidth = 7.5;
  for (const [x1, y1, x2, y2] of arms) {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
  }

  // Crisp white crosshair arms
  c.strokeStyle = '#ffffff';
  c.lineWidth = 3.5;
  for (const [x1, y1, x2, y2] of arms) {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
  }

  // Center aiming dot
  c.fillStyle = 'rgba(12, 16, 18, 0.85)';
  c.beginPath();
  c.arc(cx, cy, 4.5, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.arc(cx, cy, 2.4, 0, Math.PI * 2);
  c.fill();

  c.restore();
}

function drawHitmarkerTicks(
  c: CanvasRenderingContext2D,
  innerR: number,
  outerR: number,
  alpha: number,
  outlineWidth: number,
  colorWidth: number,
  coreWidth: number,
) {
  const dirs: [number, number][] = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];
  const invSqrt2 = Math.SQRT1_2;

  c.save();
  c.globalAlpha = alpha;
  c.lineCap = 'butt';

  const strokeAll = (style: string, width: number, pad: number) => {
    if (width <= 0) return;
    c.strokeStyle = style;
    c.lineWidth = width;
    for (const [dx, dy] of dirs) {
      c.beginPath();
      c.moveTo(cx + dx * (innerR - pad) * invSqrt2, cy + dy * (innerR - pad) * invSqrt2);
      c.lineTo(cx + dx * (outerR + pad) * invSqrt2, cy + dy * (outerR + pad) * invSqrt2);
      c.stroke();
    }
  };

  strokeAll('#180606', outlineWidth, 3);
  strokeAll('#ff332b', colorWidth, 0);
  strokeAll('#fff5cc', coreWidth, -1.5);

  c.restore();
}

export default defineWord({
  name: 'Hitmarker',
  summary: 'Crisp X flashes on the crosshair',
  meaning:
    'Four short diagonal lines snap into an X around the crosshair the instant a shot lands, expanding slightly and fading within a fraction of a second. It confirms contact immediately, often turning red or gold on a critical hit.',
  ask: 'Add a hitmarker on impact: flash 4 crisp diagonal X-ticks around the crosshair that expand outward and fade within 100 to 150 ms, turning red on crits, without shaking or flashing the screen.',
  right: [
    'Four crisp diagonal ticks form an X right around the crosshair',
    'Snaps outward slightly and vanishes within about 120 ms',
  ],
  wrong: [
    'The whole screen flashing black and white (that is impact frame)',
    'The entire view rattling on hit (that is screen shake)',
    'The X lingering on the crosshair long after the shot',
  ],
  searches:
    'crosshair reticle fps shooter confirm x mark headshot crit cod hit confirmation tick feedback damage',
  confusedWith: ['impact-frame', 'screen-shake', 'floating-damage-numbers', 'hit-spark'],
  order: 60,
  picture: {
    kind: 'motion',
    background: '#485231',
    loop: 1.4,
    still: 0.5,
    frames: [0.18, 0.4, 0.5, 0.62, 0.88],
    draw({ c, mix }, time, on) {
      drawRange(c);
      drawTarget(c);
      drawWeaponAndTracer(c, time, mix);
      drawCrosshair(c);

      if (!on || time < impact || time >= impact + hitDuration) return;

      const p = (time - impact) / hitDuration;
      const expand = 1 - (1 - p) ** 2.4;
      const innerR = mix(24, 56, expand);
      const outerR = mix(82, 120, expand);
      const alpha = p < 0.2 ? 1 : Math.max(0, (1 - (p - 0.2) / 0.8) ** 1.5);

      // Subtle motion trace showing the outward snap even when paused
      if (p < 0.35) {
        drawHitmarkerTicks(c, innerR + 20, outerR + 24, alpha * 0.22, 0, 6, 0);
      } else {
        drawHitmarkerTicks(c, 26, 78, alpha * 0.28, 0, 5, 0);
      }

      // Main razor-crisp 4-tick diagonal X hitmarker
      drawHitmarkerTicks(c, innerR, outerR, alpha, 16, 11, 5);
    },
  },
});
