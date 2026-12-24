import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Delayed health bar',
  summary: 'Trailing bar drains after a hit',
  meaning:
    'When a hit lands, the main health bar drops at once while a bright trailing bar pauses briefly at the old level, then drains down to show how much damage you dealt.',
  ask: 'Add a delayed health bar: drop the main bar immediately on hit, hold a bright trailing damage bar for 200 to 300 ms, then drain it smoothly over 0.5 seconds instead of snapping.',
  right: [
    'Main bar snaps down at once while a bright trailing chunk holds briefly',
    'Trailing chunk drains smoothly down to the new level',
  ],
  wrong: [
    'The health bar snaps down with no trailing chunk',
    'The struck enemy flashes white instead (that is hit flash)',
    'The whole game freezes on impact (that is hit stop)',
  ],
  searches:
    'hp bar chip damage trailing ghost drain delayed health chunk souls fighting ui life meter hud feedback health bar lag',
  confusedWith: ['hit-flash', 'hit-stop', 'floating-damage-numbers', 'smoothing', 'segmented-health-bar'],
  order: 41,
  picture: {
    kind: 'motion',
    background: '#2e2654',
    loop: 2,
    still: 0.55,
    frames: [0.25, 0.55, 0.9, 1.12, 1.45],
    draw({ c, block, floor, ease, mix, clamp }, time, on) {
      const impact = 0.45;
      const hold = 0.25;
      const drain = 0.55;
      const since = Math.max(0, time - impact);

      const oldHp = 0.85;
      const newHp = 0.4;
      const hp = time < impact ? oldHp : newHp;
      const drainProgress = ease(clamp((time - (impact + hold)) / drain));
      const chip = time < impact + hold ? oldHp : mix(oldHp, newHp, drainProgress);

      // --- Health bar (upper canvas) ---
      const barX = 144;
      const barY = 86;
      const barW = 556;
      const barH = 82;
      const pad = 8;
      const innerX = barX + pad;
      const innerY = barY + pad;
      const innerW = barW - pad * 2;
      const innerH = barH - pad * 2;

      // Iconic heart emblem on the left so the bar reads instantly as health
      const hx = 92;
      const hy = barY + barH / 2 + 2;
      c.save();
      c.fillStyle = '#f25c66';
      c.beginPath();
      c.moveTo(hx, hy + 24);
      c.bezierCurveTo(hx - 34, hy + 2, hx - 34, hy - 26, hx - 14, hy - 26);
      c.bezierCurveTo(hx - 4, hy - 26, hx, hy - 16, hx, hy - 12);
      c.bezierCurveTo(hx, hy - 16, hx + 4, hy - 26, hx + 14, hy - 26);
      c.bezierCurveTo(hx + 34, hy - 26, hx + 34, hy + 2, hx, hy + 24);
      c.fill();
      c.restore();

      // Bar dark recessed track and crisp frame
      c.save();
      c.fillStyle = '#151026';
      c.beginPath();
      c.roundRect(barX, barY, barW, barH, 14);
      c.fill();

      // Clip interior fills
      c.save();
      c.beginPath();
      c.roundRect(innerX, innerY, innerW, innerH, 8);
      c.clip();

      // Trailing damage chunk (ONLY when on === true)
      if (on && chip > hp + 0.002) {
        const startX = innerX + innerW * hp;
        const chipW = innerW * (chip - hp);

        // Blazing gold-white trailing bar
        c.fillStyle = '#ffe566';
        c.fillRect(startX, innerY, chipW, innerH);
        c.fillStyle = '#fff9cc';
        c.fillRect(startX, innerY, chipW, innerH * 0.34);

        // Subtle leftward drain chevrons inside the chip zone so paused frames show direction
        if (chipW > 30) {
          c.save();
          c.strokeStyle = 'rgba(130, 74, 12, 0.42)';
          c.lineWidth = 4;
          c.lineCap = 'round';
          c.lineJoin = 'round';
          const cy = innerY + innerH / 2;
          const step = 28;
          for (let cx = startX + 20; cx < startX + chipW - 14; cx += step) {
            c.beginPath();
            c.moveTo(cx + 8, cy - 11);
            c.lineTo(cx - 4, cy);
            c.lineTo(cx + 8, cy + 11);
            c.stroke();
          }
          c.restore();
        }

        // Faint ghost guide at the old HP edge while draining
        if (chip < oldHp - 0.01) {
          const oldX = innerX + innerW * oldHp;
          c.save();
          c.strokeStyle = 'rgba(255, 240, 160, 0.45)';
          c.lineWidth = 3;
          c.setLineDash([7, 6]);
          c.beginPath();
          c.moveTo(oldX, innerY + 4);
          c.lineTo(oldX, innerY + innerH - 4);
          c.stroke();
          c.restore();
        }
      }

      // Main crimson HP fill (identical in without and with)
      const mainW = innerW * hp;
      c.fillStyle = '#e63946';
      c.fillRect(innerX, innerY, mainW, innerH);
      c.fillStyle = 'rgba(255, 255, 255, 0.24)';
      c.fillRect(innerX, innerY, mainW, innerH * 0.32);

      // Crisp seam at the right edge of the main bar when chip is visible
      if (on && chip > hp + 0.002) {
        c.fillStyle = '#ffffff';
        c.fillRect(innerX + mainW - 2, innerY, 4, innerH);
      }

      // Subtle quarter tick marks across the bar
      c.fillStyle = 'rgba(21, 16, 38, 0.28)';
      for (const mark of [0.25, 0.5, 0.75]) {
        c.fillRect(innerX + innerW * mark - 1.5, innerY, 3, innerH);
      }

      c.restore();

      // Outer frame border
      c.strokeStyle = '#e6e0f8';
      c.lineWidth = 5;
      c.beginPath();
      c.roundRect(barX, barY, barW, barH, 14);
      c.stroke();
      c.restore();

      // --- Strike scene below (100% identical in without and with) ---
      const floorY = 446;
      floor(floorY);

      // Yellow attacker lunges in before impact, then recovers back left
      const attackerX =
        time < impact ? mix(165, 458, (time / impact) ** 2.2) : mix(458, 185, ease(clamp(since / 0.45)));
      const attackerLean = time < impact ? mix(0, 0.22, time / impact) : mix(-0.1, 0, clamp(since / 0.28));
      block(attackerX, floorY, { size: 94, lean: attackerLean });

      // Target block recoils slightly on hit (no flash, no freeze)
      const recoil = since > 0 ? 28 * Math.exp(-6 * since) * Math.min(1, since * 24) : 0;
      const targetX = 562 + recoil;
      block(targetX, floorY, { size: 118, color: '#56b4c8' });

      // Identical small impact spark right on contact
      if (time >= impact && time < impact + 0.14) {
        const sparkAlpha = 1 - (time - impact) / 0.14;
        c.save();
        c.globalAlpha = sparkAlpha;
        c.fillStyle = '#fff3c4';
        c.beginPath();
        for (let i = 0; i < 12; i++) {
          const angle = (i / 12) * Math.PI * 2;
          const reach = i % 2 ? 16 : 42;
          c.lineTo(494 + Math.cos(angle) * reach, 392 + Math.sin(angle) * reach);
        }
        c.fill();
        c.restore();
      }
    },
  },
});
