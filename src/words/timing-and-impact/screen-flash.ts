import { defineWord } from '../../dictionary/word';

const ground = 432;
const dropStart = 0.06;
const landTime = 0.48;
const detonateTime = 0.62;
const smokeEnd = 1.48;
const bombX = 486;

function drawBackdrop(c: CanvasRenderingContext2D) {
  // Subtle dark silhouettes across the viewport so full-screen brightness shift reads edge-to-edge
  c.fillStyle = '#2d1119';
  c.fillRect(48, 224, 62, ground - 224);
  c.fillRect(634, 198, 76, ground - 198);
  c.fillStyle = '#36151f';
  c.fillRect(118, 304, 48, ground - 304);
  c.fillRect(574, 286, 54, ground - 286);
}

function drawBomb(c: CanvasRenderingContext2D, x: number, y: number, squash: number, pulse: number) {
  const rx = 34 / Math.sqrt(squash);
  const ry = 34 * squash;
  const cy = y - ry;

  c.save();
  c.translate(x, cy);

  // Localized warm glow around the armed bomb
  const glow = c.createRadialGradient(0, 0, 8, 0, 0, 56 + pulse * 18);
  glow.addColorStop(0, `rgba(255, 168, 64, ${0.28 + pulse * 0.35})`);
  glow.addColorStop(1, 'rgba(255, 120, 30, 0)');
  c.fillStyle = glow;
  c.beginPath();
  c.arc(0, 0, 56 + pulse * 18, 0, Math.PI * 2);
  c.fill();

  // Dark iron orb body
  c.fillStyle = '#221b20';
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  c.fill();

  // Metallic rim highlight
  c.fillStyle = '#4e3f49';
  c.beginPath();
  c.ellipse(-rx * 0.28, -ry * 0.28, rx * 0.28, ry * 0.18, -0.5, 0, Math.PI * 2);
  c.fill();

  // Glowing unstable core band
  c.fillStyle = pulse > 0.5 ? '#ffe394' : '#ff8c38';
  c.beginPath();
  c.ellipse(0, 0, rx * (0.38 + pulse * 0.14), ry * (0.38 + pulse * 0.14), 0, 0, Math.PI * 2);
  c.fill();

  // Fuse cap & bright spark on top
  c.fillStyle = '#3a2e35';
  c.fillRect(-9, -ry - 7, 18, 10);

  c.strokeStyle = '#d9b88c';
  c.lineWidth = 4;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, -ry - 7);
  c.quadraticCurveTo(8, -ry - 22, 18, -ry - 20);
  c.stroke();

  c.fillStyle = '#ffd86b';
  c.beginPath();
  c.arc(18, -ry - 20, 5 + pulse * 4, 0, Math.PI * 2);
  c.fill();

  c.restore();
}

function drawExplosion(c: CanvasRenderingContext2D, x: number, y: number, since: number) {
  const u = Math.min(1, since / (smokeEnd - detonateTime));

  // Scorch mark left on the floor
  const scorchAlpha = Math.max(0, 0.55 * (1 - Math.max(0, u - 0.65) / 0.35));
  c.fillStyle = `rgba(22, 8, 12, ${scorchAlpha})`;
  c.beginPath();
  c.ellipse(x, y + 3, 56, 10, 0, 0, Math.PI * 2);
  c.fill();

  // Localized orange fireball puff (intentionally localized so corners stay dim in "without")
  if (since < 0.36) {
    const f = since / 0.36;
    const radius = 78 + 18 * Math.sin(Math.min(1, f * 1.6) * Math.PI) - f * 24;
    const cy = y - 50 - f * 22;
    const alpha = Math.max(0, 1 - f ** 1.7);

    const halo = c.createRadialGradient(x, cy, radius * 0.15, x, cy, radius * 1.65);
    halo.addColorStop(0, `rgba(255, 226, 128, ${0.55 * alpha})`);
    halo.addColorStop(0.55, `rgba(255, 118, 36, ${0.32 * alpha})`);
    halo.addColorStop(1, 'rgba(255, 90, 20, 0)');
    c.fillStyle = halo;
    c.beginPath();
    c.arc(x, cy, radius * 1.65, 0, Math.PI * 2);
    c.fill();

    // Billowing orange lobes
    const lobes: [dx: number, dy: number, r: number][] = [
      [0, 0, 0.85],
      [-0.58, 0.18, 0.58],
      [0.6, 0.15, 0.56],
      [-0.28, -0.5, 0.52],
      [0.34, -0.44, 0.48],
    ];
    c.fillStyle = `rgba(242, 104, 34, ${0.95 * alpha})`;
    for (const [dx, dy, r] of lobes) {
      c.beginPath();
      c.arc(x + dx * radius, cy + dy * radius, r * radius, 0, Math.PI * 2);
      c.fill();
    }

    // Bright yellow-cream inner core
    c.fillStyle = `rgba(255, 224, 112, ${0.95 * alpha})`;
    c.beginPath();
    c.arc(x, cy + 4, radius * 0.52, 0, Math.PI * 2);
    c.fill();

    // Small local sparks flying from the blast
    const sparks: [angle: number, dist: number, size: number][] = [
      [-2.5, 1.15, 5],
      [-1.9, 1.32, 4],
      [-1.25, 1.25, 5],
      [-0.55, 1.1, 4],
      [-0.18, 0.95, 3.5],
      [-2.95, 1.0, 3.5],
    ];
    c.fillStyle = `rgba(255, 214, 110, ${alpha})`;
    for (const [a, d, s] of sparks) {
      const dist = radius * (0.65 + f * d * 1.1);
      c.beginPath();
      c.arc(x + Math.cos(a) * dist, cy + Math.sin(a) * dist, s, 0, Math.PI * 2);
      c.fill();
    }
  }

  // Rising smoke puffs after detonation
  if (since > 0.05 && since < smokeEnd - detonateTime) {
    const s = (since - 0.05) / (smokeEnd - detonateTime - 0.05);
    const smokeAlpha = Math.sin(Math.min(1, s * 2.4) * (Math.PI / 2)) * (1 - s) ** 1.3 * 0.65;
    const puffs: [dx: number, rise: number, r: number][] = [
      [-28, 42 + s * 72, 26 + s * 16],
      [24, 36 + s * 64, 24 + s * 14],
      [2, 54 + s * 90, 30 + s * 18],
    ];
    c.fillStyle = `rgba(116, 84, 92, ${smokeAlpha})`;
    for (const [dx, rise, r] of puffs) {
      c.beginPath();
      c.arc(x + dx * (1 + s * 0.45), y - rise, r, 0, Math.PI * 2);
      c.fill();
    }
  }
}

function drawScreenFlash(c: CanvasRenderingContext2D, strength: number) {
  if (strength <= 0.01) return;

  c.save();
  // Additive warm-white bloom pass lifts the entire frame and blows out bright areas first
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = `rgba(255, 248, 232, ${Math.min(1, strength * 0.65)})`;
  c.fillRect(-1000, -1000, 3000, 3000);

  // Full-screen white-cream wash edge-to-edge so even dark corners bleach bright white
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = `rgba(255, 252, 242, ${Math.min(0.92, strength * 0.78)})`;
  c.fillRect(-1000, -1000, 3000, 3000);
  c.restore();
}

export default defineWord({
  name: 'Screen flash',
  summary: 'Whole screen flashes bright white',
  meaning:
    'A sudden, bright wash of white or warm color floods the entire viewport on a huge explosion or killing blow, then fades away within a fraction of a second. It sells blinding energy without redrawing the scene.',
  ask: 'Add a screen flash on explosions or finishers: wash the whole viewport with additive white peaking at 70 to 90 percent and fading in 80 to 150 ms, never more than 3 flashes a second.',
  right: [
    'Bright white or warm wash covers the whole frame edge-to-edge at detonation',
    'Peaks instantly on impact and fades back to normal within a split second',
  ],
  wrong: [
    'Flipping shapes into stark black-and-white ink silhouettes (that is an impact frame)',
    'Lingering bright white for a full second as exposure slowly recovers (that is eye adaptation)',
    'Only flashing a small glow around the blast while screen corners stay dark',
  ],
  searches:
    'screen flash flashbang whiteout explosion lightning thunder blinding crit finisher ko burst additive bright white wash full screen blast nuke glare',
  confusedWith: ['impact-frame', 'eye-adaptation', 'damage-flash', 'lightning-storm'],
  order: 36,
  picture: {
    kind: 'motion',
    background: '#451d26',
    loop: 1.8,
    still: 0.63,
    frames: [0.24, 0.56, 0.63, 0.74, 1.15],
    draw({ c, block, floor, ease, mix }, time, on) {
      drawBackdrop(c);
      floor(ground);

      // Yellow block kinematics (100% identical with and without screen flash)
      let bx = 228;
      let bLean = 0.04;
      let bStretch = 1;

      if (time >= landTime && time < detonateTime) {
        const u = ease((time - landTime) / (detonateTime - landTime));
        bLean = mix(0.04, -0.08, u);
        bStretch = mix(1, 0.94, u);
      } else if (time >= detonateTime && time < 1.1) {
        const since = time - detonateTime;
        const kick = Math.exp(-6.5 * since);
        bx = 228 - 30 * Math.sin(Math.min(1, since / 0.12) * (Math.PI / 2)) * kick;
        bLean = -0.22 * kick;
        bStretch = 1 - 0.07 * kick;
      }

      block(bx, ground, { size: 120, stretch: bStretch, lean: bLean });

      // Bomb falling, arming, then detonating (100% identical with and without screen flash)
      if (time < detonateTime) {
        let by = 92;
        let squash = 1;
        let pulse = 0;

        if (time >= dropStart && time < landTime) {
          const u = (time - dropStart) / (landTime - dropStart);
          by = mix(92, ground, u * u);
          squash = 1 + 0.14 * u;
        } else if (time >= landTime) {
          const u = (time - landTime) / (detonateTime - landTime);
          by = ground;
          squash = 1 - 0.22 * Math.exp(-16 * u) + 0.08 * Math.sin(u * Math.PI * 3);
          pulse = u;
        }
        drawBomb(c, bombX, by, squash, pulse);
      } else if (time < smokeEnd) {
        drawExplosion(c, bombX, ground, time - detonateTime);
      }

      // The ONLY difference when `on` is true: full-screen bright white-cream additive flash
      if (on && time >= detonateTime) {
        const since = time - detonateTime;
        const strength = since <= 0.03 ? 0.88 : 0.88 * Math.exp(-9.8 * (since - 0.03));
        drawScreenFlash(c, strength);
      }
    },
  },
});
