import { defineWord } from '../../dictionary/word';

const [floorY, baseX, blockSize] = [440, 305, 148];
const [gunPivotDx, gunPivotDy] = [34, -64];
const [barrelLen, muzzleX, muzzleY] = [156, baseX + gunPivotDx + 156, floorY + gunPivotDy];
const [fireTime, kickRise, recoverTime] = [0.34, 0.08, 0.78];

/** Recoil amount (0 at rest, 1 at peak kick) from time alone. */
function recoilAt(time: number): number {
  const dt = time - fireTime;
  if (dt <= 0) return 0;
  if (dt < kickRise) {
    const u = dt / kickRise;
    return 1 - (1 - u) ** 3;
  }
  const r = (dt - kickRise) / recoverTime;
  if (r >= 1) return 0;
  return (1 - r) ** 2.3;
}

export default defineWord({
  name: 'Recoil',
  summary: 'Weapon kicks back when firing',
  meaning:
    'When a weapon fires, the shot pushes it sharply backward and tilts the muzzle upward before it settles back on aim. That instant kick makes every shot feel heavy and powerful instead of like a weightless laser pointer.',
  ask: 'Add weapon recoil on fire: kick the weapon backward and tilt the muzzle up 15 to 25 degrees immediately, then ease smoothly back on aim over 0.25 seconds instead of staying rigid.',
  right: [
    'Sharp backward kick and upward muzzle rise right as the shot leaves',
    'Smooth, damped recovery back to the resting aim',
  ],
  wrong: [
    'Gun stays bolted motionless while shots fly out',
    'The target gets pushed back instead (that is knockback)',
    'The whole camera rattles instead of the weapon (that is screen shake)',
  ],
  searches:
    'kickback kick gun shooter cannon blaster muzzle rise climb fire shot shooting punch punchy fps weapon recoil weightless toy laser',
  confusedWith: ['knockback', 'screen-shake', 'camera-kick', 'muzzle-flash', 'burst-fire'],
  order: 20,
  picture: {
    kind: 'motion',
    background: '#443d38',
    loop: 1.6,
    still: 0.44,
    frames: [0.16, 0.44, 0.58, 0.82, 1.3],
    draw({ c, block, floor, arrow, clamp }, time, on) {
      floor(floorY);

      const dt = time - fireTime;
      const kick = on ? recoilAt(time) : 0;

      // Subtle horizontal aim line from the resting muzzle (identical in without and with)
      c.save();
      c.strokeStyle = 'rgba(255,255,255,0.26)';
      c.lineWidth = 3.5;
      c.setLineDash([12, 10]);
      c.beginPath();
      c.moveTo(muzzleX + 8, muzzleY);
      c.lineTo(742, muzzleY);
      c.stroke();
      c.restore();

      const drawBlaster = (x: number, y: number, angle: number, slideBack: number, alpha = 1) => {
        c.save();
        c.globalAlpha = alpha;
        c.translate(x, y);
        c.rotate(angle);

        // Main chunky receiver body
        c.fillStyle = '#202630';
        c.beginPath();
        c.roundRect(-30, -24, 112, 48, 11);
        c.fill();

        // Top steel highlight strip
        c.fillStyle = '#606e84';
        c.beginPath();
        c.roundRect(-22, -19, 94, 12, 5);
        c.fill();

        // Warm accent stripe on receiver
        c.fillStyle = '#ff9838';
        c.beginPath();
        c.roundRect(-10, 3, 56, 9, 4.5);
        c.fill();

        // Grip underneath
        c.fillStyle = '#161a21';
        c.beginPath();
        c.roundRect(-12, 18, 22, 28, 6);
        c.fill();

        // Recoiling heavy barrel + flared muzzle brake
        const bx = 72 - slideBack;
        c.fillStyle = '#384254';
        c.beginPath();
        c.roundRect(bx, -15, barrelLen - 72, 30, 6);
        c.fill();

        c.fillStyle = '#8494ad';
        c.fillRect(bx + 5, -11, barrelLen - 84, 7);

        // Muzzle tip collar
        c.fillStyle = '#1b2029';
        c.beginPath();
        c.roundRect(bx + barrelLen - 88, -20, 20, 40, 5);
        c.fill();

        c.restore();
      };

      const kickX = 96 * kick;
      const kickAngle = -0.5 * kick; // ~28.5 degrees upward muzzle rise
      const barrelSlide = 24 * kick;
      const shooterX = baseX - kickX;
      const shooterLean = -0.2 * kick;
      const shooterStretch = 1 - 0.08 * kick;

      // Faint resting ghost & directional recoil guides when recoil is active
      if (on && kick > 0.04) {
        const guideAlpha = clamp(kick * 1.45);

        // Resting position ghost of the block and horizontal blaster
        block(baseX, floorY, { size: blockSize, alpha: 0.2 * guideAlpha, eyes: false });
        drawBlaster(baseX + gunPivotDx, floorY + gunPivotDy, 0, 0, 0.24 * guideAlpha);

        // Dashed resting outline for the block
        c.save();
        c.globalAlpha = 0.5 * guideAlpha;
        c.strokeStyle = '#ffffff';
        c.lineWidth = 3.5;
        c.setLineDash([10, 8]);
        c.beginPath();
        c.roundRect(baseX - blockSize / 2, floorY - blockSize, blockSize, blockSize, 18);
        c.stroke();
        c.restore();

        // Crisp backward kick arrow above the shooter showing horizontal pushback
        if (kickX > 22) {
          c.save();
          c.globalAlpha = 0.94 * guideAlpha;
          const arrowY = floorY - blockSize - 46;
          arrow(
            [
              [baseX, arrowY],
              [shooterX - 6, arrowY],
            ],
            9,
          );
          c.restore();
        }

        // Curved upward muzzle-rise arc from horizontal aim to tilted barrel
        if (Math.abs(kickAngle) > 0.07) {
          const pivotX = shooterX + gunPivotDx;
          const pivotY = floorY + gunPivotDy;
          const arcR = barrelLen + 30;
          const startA = 0;
          const endA = kickAngle;

          c.save();
          c.globalAlpha = 0.94 * guideAlpha;

          // Translucent angle wedge
          c.fillStyle = 'rgba(255,255,255,0.18)';
          c.beginPath();
          c.moveTo(pivotX, pivotY);
          c.arc(pivotX, pivotY, arcR, startA, endA, true);
          c.closePath();
          c.fill();

          // Bold curved arc arrow pointing upward
          const arcStop = endA + 0.075;
          c.strokeStyle = '#ffffff';
          c.lineWidth = 8;
          c.lineCap = 'round';
          c.beginPath();
          c.arc(pivotX, pivotY, arcR, startA, arcStop, true);
          c.stroke();

          const tipX = pivotX + Math.cos(endA) * arcR;
          const tipY = pivotY + Math.sin(endA) * arcR;
          const tangent = endA - Math.PI / 2;
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.moveTo(tipX, tipY);
          c.lineTo(tipX + Math.cos(tangent + 2.55) * 22, tipY + Math.sin(tangent + 2.55) * 22);
          c.lineTo(tipX + Math.cos(tangent - 2.55) * 22, tipY + Math.sin(tangent - 2.55) * 22);
          c.closePath();
          c.fill();
          c.restore();
        }

        // Heel skid lines on the floor under the pushed-back shooter
        c.save();
        c.strokeStyle = `rgba(255,255,255,${0.62 * guideAlpha})`;
        c.lineWidth = 6.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(baseX - blockSize * 0.36, floorY + 6);
        c.lineTo(shooterX - blockSize * 0.25, floorY + 6);
        c.stroke();
        c.restore();
      }

      // Active shooter block and blaster
      block(shooterX, floorY, { size: blockSize, lean: shooterLean, stretch: shooterStretch });
      drawBlaster(
        shooterX + gunPivotDx,
        floorY + gunPivotDy + (1 - shooterStretch) * 14,
        kickAngle,
        barrelSlide,
      );

      // Muzzle flash (100% identical in without and with)
      if (dt >= 0 && dt < 0.2) {
        const flash = 1 - dt / 0.2;
        c.save();
        c.translate(muzzleX + 8, muzzleY);
        c.globalAlpha = Math.min(1, flash * 1.25);

        // Outer warm burst
        c.fillStyle = '#ff9838';
        c.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const r = (i % 2 === 0 ? 48 : 19) * (0.65 + flash * 0.5);
          const px = Math.cos(a) * r * (Math.cos(a) > 0 ? 1.4 : 0.7);
          const py = Math.sin(a) * r;
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.closePath();
        c.fill();

        // Bright white-yellow core
        c.fillStyle = '#fff9d6';
        c.beginPath();
        c.ellipse(8, 0, 26 * flash, 14 * flash, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }

      // Fired energy bolt streaking right (100% identical in without and with)
      if (dt >= 0 && dt < 0.42) {
        const boltX = muzzleX + 20 + dt * 980;
        const streakLen = Math.min(115, dt * 880 + 28);
        if (boltX - streakLen < 780) {
          c.save();
          // Trailing glow streak
          const grad = c.createLinearGradient(boltX - streakLen, muzzleY, boltX + 22, muzzleY);
          grad.addColorStop(0, 'rgba(255,152,56,0)');
          grad.addColorStop(0.55, 'rgba(255,168,52,0.9)');
          grad.addColorStop(1, '#fff6cc');
          c.fillStyle = grad;
          c.beginPath();
          c.roundRect(boltX - streakLen, muzzleY - 14, streakLen + 22, 28, 14);
          c.fill();

          // Hot white bolt core
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.roundRect(boltX - 26, muzzleY - 7.5, 50, 15, 7.5);
          c.fill();
          c.restore();
        }
      }
    },
  },
});
