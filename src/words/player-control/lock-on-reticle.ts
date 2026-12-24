import { defineWord } from '../../dictionary/word';

const loop = 2.4;
const ground = 440;
const lockStart = 0.34;
const lockSnapEnd = 0.56;

function enemyAPos(time: number): [number, number] {
  const ang = (time / loop) * Math.PI * 2;
  const x = 515 + 95 * Math.cos(ang - 3.65) - 25 * Math.sin(2 * (ang - 1.55));
  const y = 232 - 84 * Math.cos(ang - 2.35);
  return [x, y];
}

function enemyBPos(time: number): [number, number] {
  const ang = (time / loop) * Math.PI * 2;
  const x = 520 - 95 * Math.cos(ang - 3.65);
  const y = 285 + 78 * Math.cos(ang - 2.35);
  return [x, y];
}

function drawArena(c: CanvasRenderingContext2D) {
  // Subtle arena wall gradient over the warm umber-bronze background
  const wall = c.createLinearGradient(0, 0, 0, ground);
  wall.addColorStop(0, '#302620');
  wall.addColorStop(1, '#44372d');
  c.fillStyle = wall;
  c.fillRect(-900, -900, 3000, 900 + ground);

  // Subtle distant arena pillars for depth without clutter
  c.fillStyle = 'rgba(20, 15, 12, 0.22)';
  for (const px of [68, 252, 462, 654]) {
    c.fillRect(px, 60, 44, ground - 60);
  }

  // Subtle floor horizon band
  c.fillStyle = '#241c17';
  c.fillRect(-900, ground, 3000, 900);
  c.fillStyle = 'rgba(255, 224, 185, 0.14)';
  c.fillRect(-900, ground, 3000, 3);
}

function drawEnemyDrone(c: CanvasRenderingContext2D, x: number, y: number, time: number, phase: number) {
  const hoverPulse = 0.78 + 0.22 * Math.sin(time * 16 + phase);

  c.save();
  c.translate(x, y);

  // Soft hover thruster glow underneath
  const flame = c.createRadialGradient(0, 44, 2, 0, 44, 26);
  flame.addColorStop(0, `rgba(255, 198, 120, ${0.72 * hoverPulse})`);
  flame.addColorStop(1, 'rgba(255, 110, 60, 0)');
  c.fillStyle = flame;
  c.beginPath();
  c.arc(0, 44, 26, 0, Math.PI * 2);
  c.fill();

  // Thruster nozzle
  c.fillStyle = '#2b2024';
  c.beginPath();
  c.roundRect(-16, 32, 32, 11, [0, 0, 6, 6]);
  c.fill();

  // Armored crimson enemy block body (centered on (0, 0))
  c.fillStyle = '#b94450';
  c.beginPath();
  c.roundRect(-38, -38, 76, 74, 14);
  c.fill();

  // Top armor bevel highlight
  c.fillStyle = '#d45c67';
  c.beginPath();
  c.roundRect(-32, -33, 64, 22, 8);
  c.fill();

  // Dark visor band
  c.fillStyle = '#2a161b';
  c.beginPath();
  c.roundRect(-31, -12, 54, 24, 7);
  c.fill();

  // Fierce eyes looking left toward the player
  c.fillStyle = '#ffd5b8';
  c.beginPath();
  c.roundRect(-24, -6, 12, 11, 3);
  c.roundRect(-4, -6, 12, 11, 3);
  c.fill();

  // Crisp silhouette border
  c.strokeStyle = '#3b1820';
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(-38, -38, 76, 74, 14);
  c.stroke();

  c.restore();
}

function drawBrackets(
  c: CanvasRenderingContext2D,
  radius: number,
  arm: number,
  alpha: number,
  outlineW: number,
  colorW: number,
  coreW: number,
) {
  const corners: [number, number][] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];

  const strokeSet = (style: string, width: number) => {
    if (width <= 0) return;
    c.strokeStyle = style;
    c.lineWidth = width;
    for (const [sx, sy] of corners) {
      const cx = sx * radius;
      const cy = sy * radius;
      c.beginPath();
      c.moveTo(cx - sx * arm, cy);
      c.lineTo(cx, cy);
      c.lineTo(cx, cy - sy * arm);
      c.stroke();
    }
  };

  c.save();
  c.globalAlpha = alpha;
  c.lineCap = 'square';
  c.lineJoin = 'miter';
  strokeSet('rgba(10, 18, 26, 0.85)', outlineW);
  strokeSet('#18f0ff', colorW);
  strokeSet('#e8ffff', coreW);
  c.restore();
}

function drawLockOnReticle(
  c: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  time: number,
  mix: (a: number, b: number, t: number) => number,
  clamp: (v: number) => number,
) {
  const snapU = clamp((time - lockStart) / (lockSnapEnd - lockStart));
  const snapEase = 1 - (1 - snapU) ** 3;
  const locked = time >= lockSnapEnd;

  // Faint tracking trail along recent enemy path so tracking reads when paused
  if (locked) {
    c.save();
    for (let i = 1; i <= 5; i++) {
      const prevT = (time - i * 0.055 + loop) % loop;
      const [px, py] = enemyAPos(prevT);
      c.globalAlpha = (1 - i / 6) * 0.34;
      c.strokeStyle = '#18f0ff';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(px, py, 14 - i * 1.5, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }

  // Subtle focus sightline from player toward the locked target
  c.save();
  c.globalAlpha = 0.24 * snapEase;
  c.strokeStyle = '#18f0ff';
  c.lineWidth = 2.5;
  c.setLineDash([8, 10]);
  c.beginPath();
  c.moveTo(192, ground - 48);
  c.lineTo(ax, ay);
  c.stroke();
  c.setLineDash([]);
  c.restore();

  const pulse = locked ? Math.sin((time - lockSnapEnd) * 7.5) * 2.2 : 0;
  const bracketR = mix(128, 60, snapEase) + pulse;
  const bracketRot = mix(0.42, 0, snapEase);

  c.save();
  c.translate(ax, ay);

  // Faint outer snap-in ghost brackets during the snap window so contraction reads paused
  if (time < lockSnapEnd + 0.08) {
    const trailFade = time < lockSnapEnd ? 1 : 1 - (time - lockSnapEnd) / 0.08;
    c.save();
    c.rotate(bracketRot + 0.14);
    drawBrackets(c, bracketR + 24, 24, 0.38 * trailFade, 0, 5, 0);
    c.rotate(0.14);
    drawBrackets(c, bracketR + 48, 22, 0.18 * trailFade, 0, 4, 0);
    c.restore();
  }

  // Rotating inner gold diamond & segmented target ring
  c.save();
  const ringScale = mix(1.45, 1, snapEase);
  c.scale(ringScale, ringScale);
  c.rotate(time * 1.55);
  c.globalAlpha = 0.25 + 0.75 * snapEase;

  // Dark backing + bright gold segmented circle
  const drawSegments = (style: string, width: number) => {
    c.strokeStyle = style;
    c.lineWidth = width;
    for (let i = 0; i < 4; i++) {
      const a0 = i * (Math.PI / 2) + 0.22;
      const a1 = (i + 1) * (Math.PI / 2) - 0.22;
      c.beginPath();
      c.arc(0, 0, 42, a0, a1);
      c.stroke();
    }
  };
  c.lineCap = 'round';
  drawSegments('rgba(16, 12, 6, 0.8)', 8);
  drawSegments('#ffd84d', 3.8);

  // Inner crisp rotated diamond outline
  const d = 28;
  c.beginPath();
  c.moveTo(0, -d);
  c.lineTo(d, 0);
  c.lineTo(0, d);
  c.lineTo(-d, 0);
  c.closePath();
  c.strokeStyle = 'rgba(16, 12, 6, 0.78)';
  c.lineWidth = 6.5;
  c.stroke();
  c.strokeStyle = '#ffd84d';
  c.lineWidth = 2.8;
  c.stroke();

  // 4 inward-pointing cardinal lock chevrons
  c.fillStyle = '#ffd84d';
  for (let i = 0; i < 4; i++) {
    c.save();
    c.rotate(i * (Math.PI / 2));
    c.beginPath();
    c.moveTo(0, -49);
    c.lineTo(-5.5, -58);
    c.lineTo(5.5, -58);
    c.closePath();
    c.fill();
    c.restore();
  }
  c.restore();

  // 4 crisp snapping corner brackets
  c.save();
  c.rotate(bracketRot);
  drawBrackets(c, bracketR, 24, 0.35 + 0.65 * snapEase, 11.5, 6.5, 2.2);
  c.restore();

  // Crisp center lock-on pip
  if (snapEase > 0.45) {
    c.save();
    c.globalAlpha = clamp((snapEase - 0.45) / 0.55);
    c.fillStyle = 'rgba(10, 18, 26, 0.85)';
    c.beginPath();
    c.arc(0, 0, 7, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(0, 0, 4, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  c.restore();
}

export default defineWord({
  name: 'Lock-on reticle',
  summary: 'Snapping brackets track one enemy',
  meaning:
    'A crisp target ring or corner brackets that snap onto one chosen enemy and track them smoothly as they move. It shows which foe your attacks and camera are focused on in a busy fight.',
  ask: 'Add a lock-on reticle: snap 4 crisp corner brackets and a slowly rotating inner ring onto the focused enemy within 100 to 150 ms, tracking smoothly as they move, without flashing danger zones.',
  right: [
    'Crisp corner brackets and a rotating ring snap cleanly onto one focused enemy',
    'The reticle stays centered on the locked enemy as it weaves past other foes',
  ],
  wrong: [
    'No marker showing which enemy is targeted while several foes move around',
    'A glowing warning zone before an enemy strike (that is telegraphing)',
    'Only the camera trailing the player with no target marker (that is follow camera)',
  ],
  searches:
    'target lock lock-on z-targeting souls dark souls zelda ocarina focus reticle brackets tracking enemy aim hud marker',
  confusedWith: [
    'telegraphing',
    'follow-camera',
    'circle-strafing',
    'target-magnetism',
    'weak-point',
    'objective-marker',
    'orbit-camera',
    'twin-stick-aiming',
  ],
  order: 120,
  picture: {
    kind: 'motion',
    background: '#382d26',
    loop,
    still: 1.0,
    frames: [0.16, 0.46, 1.0, 1.62, 2.12],
    draw({ c, block, mix, clamp }, time, on) {
      drawArena(c);

      // Yellow player block on the left, identical in without and with
      block(148, ground, { size: 92 });

      // Two weaving enemy blocks on the right, identical in without and with
      const [ax, ay] = enemyAPos(time);
      const [bx, by] = enemyBPos(time);
      drawEnemyDrone(c, bx, by, time, 2.1);
      drawEnemyDrone(c, ax, ay, time, 0);

      // Lock-on reticle only when on is true and lock-on has engaged
      if (on && time >= lockStart) {
        drawLockOnReticle(c, ax, ay, time, mix, clamp);
      }
    },
  },
});
