import { defineWord } from '../../dictionary/word';

const [ground, blockSize] = [395, 76];
const [startX, speed] = [140, 310];
const [tJump, tRelease] = [0.3, 0.42];
const [v0, g, vCut] = [880, 1750, 260];
const [ceilingLeft, ceilingRight, beamBottom, spikeTip] = [250, 530, 92, 138];

const dtRelease = tRelease - tJump;
const hRelease = v0 * dtRelease - 0.5 * g * dtRelease * dtRelease;

function heightAt(t: number, variable: boolean): number {
  if (t <= tJump) return 0;
  if (!variable || t <= tRelease) {
    const dt = t - tJump;
    return Math.max(0, v0 * dt - 0.5 * g * dt * dt);
  }
  const u = t - tRelease;
  return Math.max(0, hRelease + vCut * u - 0.5 * g * u * u);
}

function posAt(t: number, variable: boolean): [number, number] {
  return [startX + speed * t, ground - heightAt(t, variable)];
}

export default defineWord({
  name: 'Variable jump height',
  summary: 'Tap for low, hold for high',
  meaning:
    'How long you hold the jump button controls how high you rise. Releasing early cuts upward speed for a crisp low hop, while holding carries you to full height.',
  ask: 'Add variable jump height: when the player releases jump while rising, cut upward velocity by 45 to 60 percent for crisp short hops, rather than locking every jump to full height.',
  right: [
    'A quick tap produces a crisp low hop under hazards',
    'Holding the button reaches the full jump height cleanly',
  ],
  wrong: [
    'Every tap rockets to the same full height',
    'Releasing jump stops you dead in midair instead of arching',
    'Hovering at the top of a jump (that is apex hang time)',
  ],
  searches:
    'short hop tap hold jump height mario celeste hollow knight platformer release cut control responsive fixed low high variable jump',
  confusedWith: ['coyote-time', 'apex-hang-time', 'double-jump', 'fall-gravity'],
  order: 20,
  picture: {
    kind: 'motion',
    background: '#2a4d69',
    loop: 2.0,
    still: 0.74,
    frames: [0.14, 0.36, 0.56, 0.74, 1.06],
    draw({ c, block, button }, time, on) {
      // Floor
      c.fillStyle = '#142636';
      c.fillRect(-100, ground, 960, 220);
      c.fillStyle = '#ffffff33';
      c.fillRect(-100, ground, 960, 5);

      // Overhead ceiling hazard with red spikes (anchored to top edge)
      c.fillStyle = '#142636';
      c.fillRect(ceilingLeft, -300, ceilingRight - ceilingLeft, beamBottom + 300);
      c.fillStyle = '#ffffff26';
      c.fillRect(ceilingLeft, beamBottom - 5, ceilingRight - ceilingLeft, 5);
      const spikeCount = 8;
      const spikeW = (ceilingRight - ceilingLeft) / spikeCount;
      c.fillStyle = '#e84a3c';
      c.beginPath();
      for (let i = 0; i < spikeCount; i++) {
        const sx = ceilingLeft + i * spikeW;
        c.moveTo(sx + 2, beamBottom);
        c.lineTo(sx + spikeW / 2, spikeTip);
        c.lineTo(sx + spikeW - 2, beamBottom);
      }
      c.closePath();
      c.fill();

      // When on: show faint full-height reference arc and low-crest ghost so it reads when paused
      if (on) {
        c.save();
        c.strokeStyle = '#ffffff42';
        c.lineWidth = 4;
        c.setLineDash([6, 12]);
        c.lineCap = 'round';
        c.beginPath();
        for (let t = tRelease; t <= 1.32; t += 0.02) {
          const [x, y] = posAt(t, false);
          if (t === tRelease) c.moveTo(x, y - blockSize / 2);
          else c.lineTo(x, y - blockSize / 2);
        }
        c.stroke();
        c.restore();

        const [gx, gy] = posAt(0.56, true);
        block(gx, gy, { size: blockSize, alpha: 0.24 });
      }

      // Active jump trajectory dashed arc
      c.save();
      c.strokeStyle = '#ffffffcc';
      c.lineWidth = 6;
      c.setLineDash([5, 14]);
      c.lineCap = 'round';
      c.beginPath();
      const maxT = on ? 0.94 : 1.32;
      for (let t = 0.05; t <= maxT; t += 0.02) {
        const [x, y] = posAt(t, on);
        if (t === 0.05) c.moveTo(x, y - blockSize / 2);
        else c.lineTo(x, y - blockSize / 2);
      }
      c.stroke();
      c.restore();

      // Red marker dot at the exact moment the short tap is released
      const [rx, ry] = posAt(tRelease, on);
      c.fillStyle = '#ff5a4a';
      c.beginPath();
      c.arc(rx, ry - blockSize / 2, 12, 0, Math.PI * 2);
      c.fill();

      // Yellow block
      const [bx, by] = posAt(time, on);
      block(bx, by, { size: blockSize });

      // Short-tap jump button: 100% identical in without and with
      button(120, 466, time >= tJump && time < tRelease ? 1 : 0);
    },
  },
});
