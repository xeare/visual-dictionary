import { defineWord } from '../../dictionary/word';

const [ground, size] = [335, 92];
const [xStart, xTarget, xPin] = [115, 415, 720];
const startDelay = 0.25;
const [omega0, zeta] = [11.2, 0.2];
const sq = Math.sqrt(1 - zeta * zeta);
const omegaD = omega0 * sq;

/** Analytical underdamped harmonic oscillator step response (0 -> 1). */
function springStep(t: number): number {
  if (t <= 0) return 0;
  const decay = Math.exp(-zeta * omega0 * t);
  return 1 - decay * (Math.cos(omegaD * t) + (zeta / sq) * Math.sin(omegaD * t));
}

/** Progress from start (0) to target (1), with or without spring physics. */
function progressAt(t: number, on: boolean, ease: (v: number) => number): number {
  if (t <= 0) return 0;
  return on ? springStep(t) : ease(t / 0.28);
}

/** Draws a crisp coiled spring horizontally between x1 and x2 at height y. */
function drawSpring(c: CanvasRenderingContext2D, x1: number, x2: number, y: number): void {
  const span = x2 - x1;
  const stub = Math.min(14, span * 0.14);
  const coilStart = x1 + stub;
  const coilEnd = x2 - stub;
  const coilSpan = Math.max(12, coilEnd - coilStart);
  const coils = 6;
  // Slightly taller coils when compressed, slightly narrower when stretched
  const amp = Math.max(15, Math.min(25, 20 + (260 - span) * 0.022));

  c.save();
  c.strokeStyle = '#e8f1f5';
  c.lineWidth = 5.5;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x1, y);
  c.lineTo(coilStart, y);
  for (let i = 0; i < coils; i++) {
    const seg = coilSpan / coils;
    const bx = coilStart + i * seg;
    c.lineTo(bx + seg * 0.25, y - amp);
    c.lineTo(bx + seg * 0.75, y + amp);
  }
  c.lineTo(coilEnd, y);
  c.lineTo(x2, y);
  c.stroke();
  c.restore();
}

export default defineWord({
  name: 'Spring motion',
  summary: 'Elastic waves settle on target',
  meaning:
    'Physics-driven spring animation pulls an object toward its target using stiffness and damping, ringing past it in decaying elastic waves until it settles. Unlike fixed easing curves, it redirects smoothly if the target moves mid-flight.',
  ask: 'Use damped spring motion: set stiffness and damping (ratio 0.2 to 0.35) so it rings past the target in 2 to 4 decaying elastic waves and settles cleanly, never stopping dead or wobbling forever.',
  right: [
    'Passes the target and swings back in shrinking elastic waves',
    'Settles smoothly on the target with no sudden stop',
  ],
  wrong: [
    'Stopping dead at the target with no elastic ring',
    'Squishing the whole shape instead of moving it (that is soft body)',
    'Bending a loose tip backward during motion (that is drag)',
  ],
  searches:
    'spring damping stiffness elastic oscillate wobble jiggle harmonic physics boing ui procedural underdamped springy coil recoil ring settle',
  confusedWith: ['soft-body', 'drag'],
  order: 33,
  picture: {
    kind: 'motion',
    background: '#1d4652',
    loop: 2.8,
    still: 0.54,
    frames: [0.12, 0.54, 0.82, 1.11, 2.15],
    draw({ c, block, floor, ease, mix, clamp }, time, on) {
      floor(ground);

      const yMid = ground - size / 2;
      const at = (p: number) => mix(xStart, xTarget, p);

      // Vertical dashed target line and coral target marker (identical in both versions)
      c.save();
      c.strokeStyle = '#ffffff88';
      c.lineWidth = 4;
      c.setLineDash([10, 9]);
      c.beginPath();
      c.moveTo(xTarget, 62);
      c.lineTo(xTarget, ground);
      c.stroke();
      c.setLineDash([]);

      // Target pin head at top of target line
      c.fillStyle = '#ff6b57';
      c.beginPath();
      c.arc(xTarget, 62, 11, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#ffffff';
      c.lineWidth = 3.5;
      c.stroke();

      // Right-hand anchor bracket and spring mount pin
      c.fillStyle = '#ffffff44';
      c.beginPath();
      c.roundRect(xPin - 5, 224, 16, ground - 224, 6);
      c.fill();
      c.fillStyle = '#e8f1f5';
      c.beginPath();
      c.arc(xPin, yMid, 9, 0, Math.PI * 2);
      c.fill();
      c.restore();

      // Floor waveform: position over time (left -> right) so the damped oscillation reads paused
      const [waveX0, waveX1, waveSpanT] = [74, 686, 2.0];
      const [waveTargetY, waveScale] = [416, 82];
      const waveY = (p: number) => waveTargetY - (p - 1) * waveScale;

      c.save();
      // Dashed target level line inside floor band
      c.strokeStyle = '#ffffff40';
      c.lineWidth = 3;
      c.setLineDash([8, 8]);
      c.beginPath();
      c.moveTo(waveX0, waveTargetY);
      c.lineTo(waveX1, waveTargetY);
      c.stroke();
      c.setLineDash([]);

      // Full position-vs-time curve
      c.strokeStyle = '#ffffff';
      c.lineWidth = 7;
      c.lineJoin = c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i <= 180; i++) {
        const u = i / 180;
        const px = mix(waveX0, waveX1, u);
        const py = waveY(progressAt(u * waveSpanT, on, ease));
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.stroke();

      // Live tracking dot on the waveform
      const elapsed = time - startDelay;
      const resetBlend = ease((time - 2.45) / 0.3);
      const waveT = clamp(elapsed / waveSpanT) * (1 - resetBlend);
      const dotX = mix(waveX0, waveX1, waveT);
      const dotY = waveY(progressAt(waveT * waveSpanT, on, ease));
      c.fillStyle = '#ffc93c';
      c.beginPath();
      c.arc(dotX, dotY, 9, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#17130f';
      c.lineWidth = 3;
      c.stroke();
      c.restore();

      // Current block position (smoothly returns to start at end of loop)
      const currentP = progressAt(elapsed, on, ease) * (1 - resetBlend);
      const blockX = at(currentP);

      // Single faint ghost on the opposite side of the target while oscillating so the ring reads paused
      if (on && elapsed > 0.12 && elapsed < 1.55) {
        const peakRightX = at(springStep(Math.PI / omegaD));
        const peakLeftX = at(springStep((2 * Math.PI) / omegaD));
        const ghostX = blockX >= xTarget ? peakLeftX : peakRightX;
        const fade = clamp((1.55 - elapsed) / 0.45);
        if (Math.abs(blockX - ghostX) > 40) block(ghostX, ground, { size, alpha: 0.22 * fade });
      }

      // Coiled spring connecting the block's right face to the right-hand mount pin
      drawSpring(c, blockX + size / 2 - 4, xPin, yMid);

      // Active yellow block
      block(blockX, ground, { size });
    },
  },
});
