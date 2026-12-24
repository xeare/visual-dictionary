import { defineWord } from '../../dictionary/word';

const hit1 = 0.34;
const hit2 = 0.86;
const dur1 = 1.32;
const dur2 = 0.96;

interface PopupSpec {
  text: string;
  originX: number;
  originY: number;
  dx: number;
  dy: number;
  gravity: number;
  fontSize: number;
  crit: boolean;
}

function drawArcTrace(c: CanvasRenderingContext2D, spec: PopupSpec, u: number, alpha: number) {
  const steps = 6;
  const maxU = Math.min(u, 0.85);
  if (maxU < 0.05) return;

  c.save();
  for (let i = 1; i <= steps; i++) {
    const s = (i / (steps + 1)) * maxU;
    const px = spec.originX + spec.dx * s;
    const py = spec.originY + spec.dy * s + spec.gravity * s * s;
    const dotAlpha = alpha * (0.22 + 0.34 * (i / steps));
    const radius = spec.crit ? 5 + i * 0.55 : 3.5 + i * 0.3;
    c.fillStyle = spec.crit ? `rgba(255, 212, 82, ${dotAlpha})` : `rgba(255, 255, 255, ${dotAlpha})`;
    c.beginPath();
    c.arc(px, py, radius, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

function drawDamageNumber(c: CanvasRenderingContext2D, spec: PopupSpec, elapsed: number, duration: number) {
  if (elapsed < 0 || elapsed >= duration) return;
  const u = elapsed / duration;

  // Crisp pop-in overshoot bounce, then settle to 1.0
  let scale = 1;
  if (elapsed < 0.09) {
    const p = elapsed / 0.09;
    scale = 0.45 + (spec.crit ? 0.83 : 0.72) * (1 - (1 - p) ** 2.4);
  } else if (elapsed < 0.22) {
    const p = (elapsed - 0.09) / 0.13;
    const peak = spec.crit ? 1.28 : 1.17;
    scale = peak + (1 - peak) * (1 - (1 - p) ** 2);
  }

  // Hold full opacity near peak, then fade smoothly away
  const fadeStart = spec.crit ? 0.42 : 0.4;
  const alpha = u < fadeStart ? 1 : Math.max(0, (1 - (u - fadeStart) / (1 - fadeStart)) ** 1.25);
  if (alpha <= 0.01) return;

  const x = spec.originX + spec.dx * u;
  const y = spec.originY + spec.dy * u + spec.gravity * u * u;

  // Faint dotted hop arc so paused frames clearly show the upward launch
  drawArcTrace(c, spec, u, alpha);

  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.globalAlpha = alpha;

  // Subtle warm crit burst flare behind the gold number during its initial pop
  if (spec.crit && elapsed < 0.28) {
    const flare = 1 - elapsed / 0.28;
    c.save();
    c.globalAlpha = alpha * flare * 0.42;
    const glow = c.createRadialGradient(0, 0, 8, 0, 0, 108);
    glow.addColorStop(0, '#fff3a8');
    glow.addColorStop(0.55, 'rgba(255, 148, 24, 0.45)');
    glow.addColorStop(1, 'rgba(255, 110, 0, 0)');
    c.fillStyle = glow;
    c.beginPath();
    c.arc(0, 0, 108, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  c.font = `900 ${spec.fontSize}px "Arial Black", "Segoe UI", system-ui, sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.miterLimit = 2;

  // Crisp drop shadow offset for strong card-size legibility
  const outlineW = spec.crit ? 18 : 12;
  c.save();
  c.translate(0, spec.crit ? 7 : 5);
  c.strokeStyle = 'rgba(18, 6, 14, 0.72)';
  c.lineWidth = outlineW;
  c.strokeText(spec.text, 0, 0);
  c.restore();

  // Thick dark ink outline
  c.strokeStyle = '#1b0a14';
  c.lineWidth = outlineW;
  c.strokeText(spec.text, 0, 0);

  // Fill: crisp white for normal hit, blazing gold-orange gradient for crit
  if (spec.crit) {
    const grad = c.createLinearGradient(0, -spec.fontSize * 0.52, 0, spec.fontSize * 0.48);
    grad.addColorStop(0, '#fffbe0');
    grad.addColorStop(0.45, '#ffd426');
    grad.addColorStop(1, '#ff6a00');
    c.fillStyle = grad;
  } else {
    c.fillStyle = '#ffffff';
  }
  c.fillText(spec.text, 0, 0);

  c.restore();
}

export default defineWord({
  name: 'Floating damage numbers',
  summary: 'Numbers pop out of hit targets',
  meaning:
    'Crisp numbers spring out of a struck target on every hit, hopping up along a short arc before fading away. Critical hits pop larger and brighter, often in gold or red with an exclamation mark, so you read attack strength instantly.',
  ask: 'Add floating damage numbers on hit: pop bold outlined numbers upward along a short 0.6 to 0.9 second arc, scaling crits 1.5x larger in bright gold, without covering the target or lingering.',
  right: [
    'Numbers pop out right on impact and hop upward in a clean arc before fading',
    'Critical hits stand out immediately as larger, bolder gold or red text',
  ],
  wrong: [
    'Hits land with no numbers to show normal versus critical damage',
    'Only a trailing health bar drains down (that is a delayed health bar)',
    'Only a small X flashes on the crosshair (that is hitmarker)',
  ],
  searches:
    'damage numbers popups crit critical rpg combat text floating hit hades borderlands dfo mmo dps counter hit points popup',
  confusedWith: [
    'delayed-health-bar',
    'hitmarker',
    'floating-nameplate',
    'combo-counter',
    'count-up-numbers',
  ],
  order: 39,
  picture: {
    kind: 'motion',
    background: '#4d2b44',
    loop: 2,
    still: 1.02,
    frames: [0.18, 0.41, 0.865, 1.02, 1.46],
    draw({ c, block, floor, ease, mix, clamp }, time, on) {
      const floorY = 448;
      floor(floorY);

      // --- Two-hit combo (100% identical in without and with) ---
      let attackerX = 185;
      let attackerLean = 0;
      let attackerStretch = 1;

      if (time < hit1) {
        const u = time / hit1;
        attackerX = mix(185, 408, u ** 2.1);
        attackerLean = mix(0, 0.22, u);
      } else if (time < 0.62) {
        const u = ease(clamp((time - hit1) / (0.62 - hit1)));
        attackerX = mix(408, 255, u);
        attackerLean = mix(-0.08, -0.14, u);
      } else if (time < hit2) {
        const u = (time - 0.62) / (hit2 - 0.62);
        attackerX = mix(255, 418, u ** 2.3);
        attackerLean = mix(-0.14, 0.28, u);
        attackerStretch = mix(0.95, 1.08, u);
      } else {
        const u = ease(clamp((time - hit2) / 0.56));
        attackerX = mix(418, 185, u);
        attackerLean = mix(-0.12, 0, clamp((time - hit2) / 0.34));
      }

      block(attackerX, floorY, {
        size: 96,
        lean: attackerLean,
        stretch: attackerStretch,
      });

      // Sturdy enemy block recoils on each strike (no flash, no freeze)
      const since1 = Math.max(0, time - hit1);
      const since2 = Math.max(0, time - hit2);
      const recoil1 = since1 > 0 ? 18 * Math.exp(-7 * since1) * Math.min(1, since1 * 26) : 0;
      const recoil2 = since2 > 0 ? 34 * Math.exp(-5.5 * since2) * Math.min(1, since2 * 26) : 0;
      const enemyX = 524 + recoil1 + recoil2;
      const enemyLean = recoil2 * 0.004 + recoil1 * 0.003;
      block(enemyX, floorY, { size: 126, color: '#52b2bf', lean: enemyLean });

      // Neutral contact sparks (identical in without and with so both hits clearly land)
      const drawSpark = (since: number, dur: number, sx: number, sy: number, reachMax: number) => {
        if (since <= 0 || since >= dur) return;
        const alpha = 1 - since / dur;
        c.save();
        c.globalAlpha = alpha;
        c.fillStyle = '#fff3c4';
        c.beginPath();
        for (let i = 0; i < 12; i++) {
          const angle = (i / 12) * Math.PI * 2;
          const reach = i % 2 ? reachMax * 0.38 : reachMax;
          c.lineTo(sx + Math.cos(angle) * reach, sy + Math.sin(angle) * reach);
        }
        c.fill();
        c.restore();
      };

      drawSpark(since1, 0.14, 460, 392, 38);
      drawSpark(since2, 0.15, 468, 386, 52);

      // --- Floating damage numbers (ONLY when on === true) ---
      if (!on) return;

      drawDamageNumber(
        c,
        {
          text: '42',
          originX: 472,
          originY: 300,
          dx: -255,
          dy: -345,
          gravity: 118,
          fontSize: 64,
          crit: false,
        },
        time - hit1,
        dur1,
      );

      drawDamageNumber(
        c,
        {
          text: '185!',
          originX: 526,
          originY: 278,
          dx: 22,
          dy: -245,
          gravity: 78,
          fontSize: 122,
          crit: true,
        },
        time - (hit2 + 0.01),
        dur2,
      );
    },
  },
});
