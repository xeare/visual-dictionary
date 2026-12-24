import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Skillshot indicator',
  summary: 'Glowing ground arrow previews shot path',
  meaning:
    'A translucent glowing shape projected onto the ground while aiming an ability. It shows the exact width, direction, and maximum range of a projectile or dash before you fire, then vanishes on release.',
  ask: 'Add a skillshot indicator flat on the ground while aiming: a translucent lane with bright rails and an arrowhead matching exact shot width and max range, vanishing on release without lingering marks.',
  right: [
    'Lane width and arrowhead match the actual projectile hitbox and max range',
    'Sits flat on the ground beneath characters and disappears the instant you fire',
  ],
  wrong: [
    'A thin line that hides the real hitbox width or stops short of max range',
    'Permanent painted marks left on the floor (that is decals)',
    'Environmental floor paths guiding the eye (that is leading lines)',
  ],
  searches:
    'skillshot indicator moba league lol dota hades aim aiming range line arrow projectile hitbox preview cast lane ground guide reticle spell',
  confusedWith: ['decals', 'leading-lines', 'attack-marker', 'trajectory-preview'],
  order: 35,
  picture: {
    kind: 'motion',
    background: '#1b262c',
    loop: 2.4,
    still: 1.05,
    frames: [0.2, 0.65, 1.05, 1.45, 1.76],
    draw({ c, ease, mix, clamp }, time, on) {
      const cx = 148;
      const cy = 286;
      const ex = 516;
      const castTime = 1.25;
      const hitTime = 1.66;
      const maxRange = 468;
      const laneW = 54;
      const arrowLen = 68;

      // Enemy drifts gently downward into position, then recoils slightly on hit (identical with and without)
      const drift = ease(clamp(time / 0.95));
      const baseEy = mix(208, 246, drift);
      const lockedAngle = Math.atan2(246 - cy, ex - cx);

      const hitAge = time - hitTime;
      const recoil =
        hitAge > 0 && hitAge < 0.45
          ? Math.sin(clamp(hitAge / 0.12) * Math.PI * 0.5) * Math.exp(-7 * hitAge) * 18
          : 0;
      const enemyX = ex + Math.cos(lockedAngle) * recoil;
      const enemyY = baseEy + Math.sin(lockedAngle) * recoil;

      // Caster sweeps aim from off-target (angled down-right) onto the enemy before casting
      const sweepT = ease(clamp((time - 0.16) / 0.72));
      const startAngle = 0.34;
      const aimAngle = time < castTime ? mix(startAngle, lockedAngle, sweepT) : lockedAngle;

      // --- 1. Top-down MOBA arena floor (identical with and without) ---
      const floorGrad = c.createRadialGradient(380, 260, 40, 380, 260, 480);
      floorGrad.addColorStop(0, '#223139');
      floorGrad.addColorStop(1, '#151e24');
      c.fillStyle = floorGrad;
      c.fillRect(-900, -900, 3000, 3000);

      // Subtle arena stone tile grid
      c.save();
      c.strokeStyle = 'rgba(130, 170, 185, 0.08)';
      c.lineWidth = 1.5;
      const tile = 64;
      for (let x = 28; x < 760; x += tile) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, 520);
        c.stroke();
      }
      for (let y = 30; y < 520; y += tile) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(760, y);
        c.stroke();
      }

      // Faint arena lane center ring so the space reads as a top-down battleground
      c.strokeStyle = 'rgba(140, 185, 195, 0.09)';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(380, 260, 150, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(380, 260, 138, 0, Math.PI * 2);
      c.stroke();
      c.restore();

      // --- 2. Skillshot indicator flat on the ground (ONLY when on === true, vanishes on cast) ---
      if (on && time < castTime) {
        const lockPulse = time > 0.88 ? 0.5 + 0.5 * Math.sin((time - 0.88) * 18) : 0;
        const halfW = laneW / 2;
        const bodyLen = maxRange - arrowLen;

        c.save();

        // Subtle dashed outer max-range circle centered on caster
        c.strokeStyle = 'rgba(72, 224, 255, 0.28)';
        c.lineWidth = 2.5;
        c.setLineDash([12, 12]);
        c.beginPath();
        c.arc(cx, cy, maxRange, -0.75, 0.85);
        c.stroke();
        c.setLineDash([]);

        // Faint sweep ghost traces while rotating aim so paused frames show motion
        if (sweepT > 0.04 && sweepT < 0.98) {
          for (const [lag, alpha] of [
            [0.14, 0.09],
            [0.07, 0.14],
          ] as const) {
            const ghostAngle = mix(startAngle, lockedAngle, ease(clamp((time - lag - 0.16) / 0.72)));
            c.save();
            c.translate(cx, cy);
            c.rotate(ghostAngle);
            c.fillStyle = `rgba(56, 224, 255, ${alpha})`;
            c.beginPath();
            c.moveTo(28, -halfW);
            c.lineTo(bodyLen, -halfW);
            c.lineTo(bodyLen, -halfW * 1.55);
            c.lineTo(maxRange, 0);
            c.lineTo(bodyLen, halfW * 1.55);
            c.lineTo(bodyLen, halfW);
            c.lineTo(28, halfW);
            c.closePath();
            c.fill();
            c.restore();
          }
        }

        // Main skillshot lane + pointed arrowhead in caster's aim frame
        c.translate(cx, cy);
        c.rotate(aimAngle);

        const arrowPath = () => {
          c.beginPath();
          c.moveTo(26, -halfW);
          c.lineTo(bodyLen, -halfW);
          c.lineTo(bodyLen, -halfW * 1.62);
          c.lineTo(maxRange, 0);
          c.lineTo(bodyLen, halfW * 1.62);
          c.lineTo(bodyLen, halfW);
          c.lineTo(26, halfW);
          c.closePath();
        };

        // Soft outer ground bloom
        arrowPath();
        c.strokeStyle = `rgba(38, 214, 255, ${0.26 + 0.1 * lockPulse})`;
        c.lineWidth = 14;
        c.lineJoin = 'round';
        c.stroke();

        // Translucent glowing corridor fill
        const laneGrad = c.createLinearGradient(26, 0, maxRange, 0);
        laneGrad.addColorStop(0, 'rgba(32, 200, 255, 0.16)');
        laneGrad.addColorStop(0.7, 'rgba(48, 224, 255, 0.32)');
        laneGrad.addColorStop(1, 'rgba(130, 248, 255, 0.56)');
        arrowPath();
        c.fillStyle = laneGrad;
        c.fill();

        // Subtle forward-moving direction chevrons inside the lane
        c.save();
        arrowPath();
        c.clip();
        c.strokeStyle = 'rgba(160, 248, 255, 0.38)';
        c.lineWidth = 3.5;
        c.lineCap = 'round';
        c.lineJoin = 'round';
        const scroll = (time * 95) % 68;
        for (let x = 52 + scroll; x < bodyLen + 10; x += 68) {
          c.beginPath();
          c.moveTo(x - 14, -14);
          c.lineTo(x, 0);
          c.lineTo(x - 14, 14);
          c.stroke();
        }
        // Subtle centerline
        c.strokeStyle = 'rgba(155, 246, 255, 0.24)';
        c.lineWidth = 2;
        c.setLineDash([8, 10]);
        c.beginPath();
        c.moveTo(34, 0);
        c.lineTo(maxRange - 18, 0);
        c.stroke();
        c.setLineDash([]);
        c.restore();

        // Crisp luminous side rails & arrowhead outline
        arrowPath();
        c.strokeStyle = lockPulse > 0.5 ? '#b8fbff' : '#6ef4ff';
        c.lineWidth = 3.6;
        c.lineJoin = 'miter';
        c.stroke();

        // Bright white-cyan highlight along the arrowhead edges
        c.strokeStyle = '#e4feff';
        c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(bodyLen, -halfW * 1.62);
        c.lineTo(maxRange, 0);
        c.lineTo(bodyLen, halfW * 1.62);
        c.stroke();

        // Subtle glowing caster base ring while aiming
        c.strokeStyle = 'rgba(92, 236, 255, 0.7)';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(0, 0, 42, 0, Math.PI * 2);
        c.stroke();

        c.restore();
      }

      // --- 3. Enemy target on the right (identical with and without) ---
      c.save();
      c.translate(enemyX, enemyY);

      // Ground drop shadow
      c.fillStyle = 'rgba(0, 0, 0, 0.38)';
      c.beginPath();
      c.ellipse(0, 8, 34, 28, 0, 0, Math.PI * 2);
      c.fill();

      // Enemy armored token body
      const flash = hitAge >= 0 && hitAge < 0.14;
      c.fillStyle = flash ? '#ffffff' : '#d6455d';
      c.strokeStyle = '#14191e';
      c.lineWidth = 3.5;
      c.beginPath();
      c.arc(0, 0, 30, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Inner shoulder/crest ring
      c.fillStyle = flash ? '#e8fcff' : '#9c283e';
      c.beginPath();
      c.arc(0, 0, 18, 0, Math.PI * 2);
      c.fill();

      // Enemy eyes looking left toward caster
      c.fillStyle = flash ? '#5cecff' : '#ffd5dc';
      c.beginPath();
      c.arc(-11, -7, 4.2, 0, Math.PI * 2);
      c.arc(-11, 7, 4.2, 0, Math.PI * 2);
      c.fill();

      // Small overhead health bar
      const hpRatio = time >= hitTime ? 0.42 : 1;
      c.fillStyle = 'rgba(10, 14, 18, 0.85)';
      c.beginPath();
      c.roundRect(-28, -48, 56, 10, 4);
      c.fill();
      c.fillStyle = '#ef4d66';
      c.beginPath();
      c.roundRect(-26, -46, 52 * hpRatio, 6, 3);
      c.fill();

      c.restore();

      // --- 4. Fired energy lance / projectile (identical with and without) ---
      if (time >= castTime && time < hitTime + 0.04) {
        const travel = clamp((time - castTime) / (hitTime - castTime));
        const dist = mix(44, Math.hypot(ex - cx, 246 - cy) - 18, travel);
        const boltHalfW = laneW / 2;

        c.save();
        c.translate(cx, cy);
        c.rotate(lockedAngle);

        // Energy tail stretching back along the exact corridor
        const tailLen = Math.min(dist - 24, 165);
        const tailGrad = c.createLinearGradient(dist - tailLen, 0, dist + 28, 0);
        tailGrad.addColorStop(0, 'rgba(42, 212, 255, 0)');
        tailGrad.addColorStop(0.55, 'rgba(66, 232, 255, 0.55)');
        tailGrad.addColorStop(1, 'rgba(215, 252, 255, 0.95)');

        c.fillStyle = tailGrad;
        c.beginPath();
        c.moveTo(dist - tailLen, -boltHalfW * 0.55);
        c.lineTo(dist - 8, -boltHalfW);
        c.lineTo(dist + 30, 0);
        c.lineTo(dist - 8, boltHalfW);
        c.lineTo(dist - tailLen, boltHalfW * 0.55);
        c.closePath();
        c.fill();

        // Crisp bright white-cyan projectile core matching the lane width
        c.fillStyle = '#e8feff';
        c.beginPath();
        c.moveTo(dist - 48, -boltHalfW * 0.42);
        c.lineTo(dist - 4, -boltHalfW * 0.58);
        c.lineTo(dist + 26, 0);
        c.lineTo(dist - 4, boltHalfW * 0.58);
        c.lineTo(dist - 48, boltHalfW * 0.42);
        c.closePath();
        c.fill();

        c.restore();
      }

      // --- 5. Impact burst on hit (identical with and without) ---
      if (hitAge >= 0 && hitAge < 0.42) {
        const p = hitAge / 0.42;
        c.save();
        c.translate(enemyX, enemyY);

        // Expanding cyan impact ring
        c.strokeStyle = `rgba(118, 244, 255, ${(1 - p) * 0.95})`;
        c.lineWidth = Math.max(1.5, 9 * (1 - p));
        c.beginPath();
        c.arc(0, 0, mix(22, 86, ease(p)), 0, Math.PI * 2);
        c.stroke();

        // Radial impact sparks
        c.strokeStyle = `rgba(225, 253, 255, ${1 - p})`;
        c.lineWidth = 3.5;
        c.lineCap = 'round';
        for (let i = 0; i < 8; i++) {
          const a = i * (Math.PI / 4) + 0.25;
          const r0 = mix(18, 48, p);
          const r1 = mix(34, 78, p);
          c.beginPath();
          c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
          c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
          c.stroke();
        }
        c.restore();
      }

      // --- 6. Player caster on the left (identical with and without) ---
      c.save();
      c.translate(cx, cy);

      // Ground drop shadow
      c.fillStyle = 'rgba(0, 0, 0, 0.38)';
      c.beginPath();
      c.ellipse(0, 8, 34, 28, 0, 0, Math.PI * 2);
      c.fill();

      c.rotate(aimAngle);

      // Casting energy emitter / staff tip pointing along aimAngle
      c.fillStyle = '#2d3d47';
      c.strokeStyle = '#14191e';
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(14, -9, 26, 18, 6);
      c.fill();
      c.stroke();

      // Glowing tip crystal
      c.fillStyle = time < hitTime ? '#7ef6ff' : '#4a6b78';
      c.beginPath();
      c.arc(36, 0, 7, 0, Math.PI * 2);
      c.fill();

      // Yellow player caster body
      c.fillStyle = '#f5c542';
      c.strokeStyle = '#14191e';
      c.lineWidth = 3.5;
      c.beginPath();
      c.arc(0, 0, 30, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Subtle top highlight
      c.fillStyle = 'rgba(255, 245, 200, 0.45)';
      c.beginPath();
      c.arc(-6, -6, 12, 0, Math.PI * 2);
      c.fill();

      // Eyes facing along aimAngle
      c.fillStyle = '#17130f';
      c.beginPath();
      c.arc(11, -8, 4.4, 0, Math.PI * 2);
      c.arc(11, 8, 4.4, 0, Math.PI * 2);
      c.fill();

      c.restore();
    },
  },
});
