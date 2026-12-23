import { defineWord } from '../../dictionary/word';

const ground = 438;
const impactStart = 0.58;
const impactEnd = 0.66;

interface TargetPose {
  x: number;
  y: number;
  lean: number;
  stretch: number;
  hurt: boolean;
}

function drawTarget(c: CanvasRenderingContext2D, pose: TargetPose, mono: boolean) {
  const { x, y, lean, stretch, hurt } = pose;
  const w = 126 / Math.sqrt(stretch);
  const h = 152 * stretch;

  c.save();
  c.translate(x, y);
  c.transform(1, 0, -lean, 1, 0, 0);

  // Sturdy horned rival block so attacker and target read as distinct silhouettes
  const traceBody = () => {
    c.beginPath();
    c.moveTo(-w / 2, 0);
    c.lineTo(-w / 2, -h + 24);
    c.quadraticCurveTo(-w / 2, -h, -w / 2 + 24, -h);
    c.lineTo(-w * 0.24, -h);
    c.lineTo(-w * 0.36, -h - 26);
    c.lineTo(-w * 0.04, -h);
    c.lineTo(w * 0.14, -h);
    c.lineTo(w * 0.38, -h - 26);
    c.lineTo(w * 0.32, -h);
    c.quadraticCurveTo(w / 2, -h, w / 2, -h + 24);
    c.lineTo(w / 2, 0);
    c.closePath();
  };

  traceBody();
  c.fillStyle = mono ? '#08080a' : '#35bed6';
  c.fill();

  if (mono) {
    // Crisp white shock-rim along the struck left side so target silhouette pops against the fist
    c.strokeStyle = '#ffffff';
    c.lineWidth = 6.5;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(-w / 2 + 4, -10);
    c.lineTo(-w / 2 + 4, -h + 24);
    c.quadraticCurveTo(-w / 2 + 4, -h + 4, -w / 2 + 24, -h + 4);
    c.stroke();

    // Jagged white shock-cracks across the struck flank
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(-w / 2 + 2, -h * 0.5);
    c.lineTo(-w * 0.1, -h * 0.62);
    c.lineTo(w * 0.1, -h * 0.46);
    c.moveTo(-w / 2 + 2, -h * 0.42);
    c.lineTo(-w * 0.14, -h * 0.32);
    c.stroke();
  } else {
    // Clean top highlight for normal full-color frames
    c.save();
    traceBody();
    c.clip();
    c.fillStyle = '#60d8ec';
    c.fillRect(-w / 2, -h, w, 26);
    c.restore();

    // Eyes facing left toward the attacker
    c.fillStyle = '#17130f';
    if (hurt) {
      c.strokeStyle = '#17130f';
      c.lineWidth = 5.5;
      c.lineCap = 'round';
      for (const side of [-0.32, -0.06]) {
        const ex = w * side;
        const ey = -h * 0.62;
        c.beginPath();
        c.moveTo(ex - 8, ey - 8);
        c.lineTo(ex + 8, ey + 8);
        c.moveTo(ex + 8, ey - 8);
        c.lineTo(ex - 8, ey + 8);
        c.stroke();
      }
    } else {
      for (const side of [-0.32, -0.06]) {
        c.beginPath();
        c.ellipse(w * side, -h * 0.62, 7.5, 11.5 * Math.min(1, stretch), 0, 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  c.restore();
}

function drawFist(
  c: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  fistX: number,
  fistY: number,
  mono: boolean,
) {
  c.save();
  // Extending arm connecting attacker to boxing glove
  c.strokeStyle = mono ? '#08080a' : '#e0a922';
  c.lineWidth = 20;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(shoulderX, shoulderY);
  c.lineTo(fistX - 18, fistY);
  c.stroke();

  if (mono) {
    c.strokeStyle = '#ffffff';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(shoulderX + 8, shoulderY - 9);
    c.lineTo(fistX - 20, fistY - 9);
    c.stroke();
  }

  // Boxing glove cuff
  c.translate(fistX, fistY);
  c.fillStyle = mono ? '#08080a' : '#fff4df';
  c.beginPath();
  c.roundRect(-36, -19, 17, 38, 5);
  c.fill();

  // Main rounded punching glove
  c.fillStyle = mono ? '#08080a' : '#eb4a3d';
  c.beginPath();
  c.roundRect(-21, -27, 52, 54, [15, 24, 24, 15]);
  c.fill();

  // Thumb bulge on top
  c.beginPath();
  c.roundRect(-13, -34, 26, 17, 8);
  c.fill();

  if (mono) {
    c.strokeStyle = '#ffffff';
    c.lineWidth = 4.5;
    c.beginPath();
    c.moveTo(-15, -24);
    c.lineTo(15, -24);
    c.quadraticCurveTo(28, -24, 28, -6);
    c.stroke();
  } else {
    c.fillStyle = '#ff8073';
    c.beginPath();
    c.roundRect(-11, -21, 26, 11, 5);
    c.fill();
  }

  c.restore();
}

function drawImpactFrameOverlay(c: CanvasRenderingContext2D, cx: number, cy: number) {
  // 1. Pure blinding white sky flooding well past any card aspect ratio
  c.fillStyle = '#ffffff';
  c.fillRect(-1000, -1000, 3000, 3000);

  // 2. Massive razor-sharp radial ink-black burst spikes converging on the hit point
  c.fillStyle = '#08080a';
  const rays = 40;
  for (let i = 0; i < rays; i++) {
    const base = (i / rays) * Math.PI * 2;
    const jitter = Math.sin(i * 12.7 + 1.3) * 0.032;
    const a = base + jitter;
    const heavy = i % 4 === 0;
    const deep = i % 3 === 0;
    const innerR = heavy ? 205 + (i % 3) * 14 : deep ? 190 + (i % 5) * 14 : 255 + (i % 4) * 18;
    const outerR = 980;
    const halfSpread = heavy ? 0.068 : deep ? 0.036 : 0.028;

    c.beginPath();
    c.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
    c.lineTo(cx + Math.cos(a - halfSpread) * outerR, cy + Math.sin(a - halfSpread) * outerR);
    c.lineTo(cx + Math.cos(a + halfSpread) * outerR, cy + Math.sin(a + halfSpread) * outerR);
    c.closePath();
    c.fill();
  }

  // 3. Sharp ink-black speed needles & jagged debris shards flying outward in the white halo
  const shards: [angle: number, r: number, len: number, thick: number][] = [
    [-2.52, 178, 72, 11],
    [-2.08, 162, 56, 8],
    [-1.48, 166, 78, 12],
    [-0.92, 180, 66, 9],
    [-0.42, 198, 82, 11],
    [0.2, 206, 68, 9],
    [-2.9, 212, 92, 11],
    [-1.76, 192, 54, 7],
    [-0.68, 148, 48, 8],
    [-1.18, 144, 44, 7],
  ];
  for (const [a, r, len, thick] of shards) {
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    const nx = -Math.sin(a) * thick;
    const ny = Math.cos(a) * thick;
    c.beginPath();
    c.moveTo(px - Math.cos(a) * (len * 0.35), py - Math.sin(a) * (len * 0.35));
    c.lineTo(px + nx, py + ny);
    c.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len);
    c.lineTo(px - nx, py - ny);
    c.closePath();
    c.fill();
  }

  // 4. Solid ink-black floor slab with jagged white impact shock cracks beneath the blow
  c.fillStyle = '#08080a';
  c.fillRect(-1000, ground, 3000, 900);

  c.strokeStyle = '#ffffff';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.lineWidth = 5.5;
  c.beginPath();
  c.moveTo(cx - 24, ground + 2);
  c.lineTo(cx - 122, ground + 20);
  c.lineTo(cx - 205, ground + 9);
  c.lineTo(cx - 310, ground + 30);
  c.moveTo(cx + 16, ground + 2);
  c.lineTo(cx + 108, ground + 24);
  c.lineTo(cx + 188, ground + 11);
  c.lineTo(cx + 285, ground + 32);
  c.stroke();

  c.lineWidth = 3.2;
  c.beginPath();
  c.moveTo(cx - 8, ground + 4);
  c.lineTo(cx - 50, ground + 46);
  c.lineTo(cx - 104, ground + 60);
  c.moveTo(cx + 22, ground + 4);
  c.lineTo(cx + 72, ground + 50);
  c.lineTo(cx + 132, ground + 58);
  c.stroke();

  // Horizontal ink speed slashes trailing behind the lunging attacker
  c.fillStyle = '#08080a';
  for (const [sx, sy, sw, sh] of [
    [40, 326, 168, 12],
    [15, 366, 192, 15],
    [62, 406, 148, 10],
  ] as const) {
    c.beginPath();
    c.moveTo(sx, sy);
    c.lineTo(sx + sw, sy - sh * 0.5);
    c.lineTo(sx + sw - 16, sy + sh * 0.5);
    c.closePath();
    c.fill();
  }
}

function drawContactFlash(c: CanvasRenderingContext2D, cx: number, cy: number) {
  // Blazing white high-contrast jagged starburst right at the fist-to-target seam
  const traceStar = (scale: number) => {
    c.beginPath();
    const spikes = 12;
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2 - 0.12;
      const isOuter = i % 2 === 0;
      const longSpike = isOuter && (i % 4 === 0 || i === 6 || i === 18);
      const r = (isOuter ? (longSpike ? 116 : 70) : 22) * scale;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
  };

  c.save();
  traceStar(1.1);
  c.fillStyle = '#08080a';
  c.fill();

  traceStar(0.92);
  c.fillStyle = '#ffffff';
  c.fill();

  c.strokeStyle = '#08080a';
  c.lineWidth = 4.5;
  c.beginPath();
  c.moveTo(cx - 26, cy - 34);
  c.lineTo(cx + 26, cy + 34);
  c.moveTo(cx + 28, cy - 22);
  c.lineTo(cx - 24, cy + 28);
  c.stroke();
  c.restore();
}

export default defineWord({
  name: 'Impact frame',
  summary: 'Stark black-and-white flash on impact',
  meaning:
    'At the exact moment a heavy hit lands, the entire frame flips to stark black and white with sharp burst lines for a split second. Stripping away all color makes the blow feel explosive and crushing.',
  ask: 'Add an impact frame on heavy hits: flip the whole scene to stark black-and-white silhouettes and burst lines for 1 to 3 frames (40 to 80 ms), not only whitening the target.',
  right: [
    'The entire frame flips to stark black and white for a split second',
    'Sharp silhouettes and radial burst lines land on the exact hit',
  ],
  wrong: [
    'Only the struck target turning white while the background stays colored (that is hit flash)',
    'Freezing motion without changing colors or contrast (that is hit stop)',
    'Holding the flash too long so it blinds the viewer instead of feeling snappy',
    'Flashing more than 3 times a second, which can trigger seizures',
  ],
  searches:
    'impact frame sakuga anime manga black and white monochrome invert flash punchy heavy strike crunch finisher smash critical hit fighting comic burst lines silhouette',
  confusedWith: [
    'hit-flash',
    'hit-stop',
    'screen-shake',
    'screen-flash',
    'speed-lines',
    'color-inversion',
    'hitmarker',
  ],
  order: 35,
  picture: {
    kind: 'motion',
    background: '#593a24',
    loop: 1.8,
    still: 0.62,
    frames: [0.24, 0.5, 0.62, 0.78, 1.24],
    draw({ c, block, floor, ease, mix, clamp }, time, on) {
      const isImpact = on && time >= impactStart && time <= impactEnd;

      // Attacker kinematics (100% identical with and without impact frame)
      let ax = 148;
      let aLean = 0;
      let aStretch = 1;
      let armReach = 46;

      if (time < 0.26) {
        const u = ease(time / 0.26);
        ax = mix(148, 118, u);
        aLean = mix(0, -0.16, u);
        aStretch = mix(1, 0.93, u);
        armReach = mix(46, -26, u);
      } else if (time < impactStart) {
        const u = (time - 0.26) / (impactStart - 0.26);
        const p = u ** 2.05;
        ax = mix(118, 290, p);
        aLean = mix(-0.16, 0.26, ease(u));
        aStretch = mix(0.93, 0.87, Math.sin(u * Math.PI));
        armReach = mix(-26, 110, clamp(u * 1.15) ** 1.25);
      } else if (time <= impactEnd) {
        const u = (time - impactStart) / (impactEnd - impactStart);
        ax = mix(290, 298, u);
        aLean = 0.28;
        aStretch = 0.92;
        armReach = 112;
      } else if (time < 1.15) {
        const u = ease((time - impactEnd) / (1.15 - impactEnd));
        ax = mix(298, 266, u);
        aLean = mix(0.28, 0.02, u);
        aStretch = mix(0.92, 1, u);
        armReach = mix(112, 48, u ** 1.3);
      } else if (time < 1.52) {
        ax = 266;
        aLean = 0.02;
        aStretch = 1;
        armReach = 48;
      } else {
        const u = ease((time - 1.52) / (1.8 - 1.52));
        ax = mix(266, 148, u);
        aLean = mix(0.02, 0, u);
        aStretch = 1;
        armReach = mix(48, 46, u);
      }

      // Target kinematics (100% identical with and without impact frame)
      let tx = 492;
      let ty = ground;
      let tLean = 0;
      let tStretch = 1;
      let hurt = false;

      if (time >= impactStart && time <= impactEnd) {
        const u = (time - impactStart) / (impactEnd - impactStart);
        tx = mix(492, 502, u);
        tLean = mix(0.18, 0.28, u);
        tStretch = 1.07;
        hurt = true;
      } else if (time > impactEnd && time < 1.15) {
        const u = (time - impactEnd) / (1.15 - impactEnd);
        const slide = 1 - (1 - u) ** 2.6;
        tx = mix(502, 626, slide);
        const hop = u < 0.62 ? Math.sin((u / 0.62) * Math.PI) : 0;
        ty = ground - 56 * hop;
        tLean = mix(0.35, 0, ease(clamp((u - 0.18) / 0.72)));
        tStretch = 1 + 0.08 * hop - 0.06 * Math.exp(-16 * Math.max(0, u - 0.62));
        hurt = u < 0.75;
      } else if (time >= 1.15 && time < 1.52) {
        tx = 626;
      } else if (time >= 1.52) {
        const u = ease((time - 1.52) / (1.8 - 1.52));
        tx = mix(626, 492, u);
      }

      const shoulderX = ax + 34 + aLean * 36;
      const shoulderY = ground - 46 * aStretch;
      const fistX = ax + armReach + aLean * 34;
      const fistY = ground - 50 * aStretch;
      const contactX = fistX + 34;
      const contactY = fistY - 4;

      if (isImpact) {
        drawImpactFrameOverlay(c, contactX, contactY);
      } else {
        floor(ground);
      }

      // Target block
      drawTarget(c, { x: tx, y: ty, lean: tLean, stretch: tStretch, hurt }, isImpact);

      // Attacker block
      block(ax, ground, {
        size: 124,
        stretch: aStretch,
        lean: aLean,
        color: isImpact ? '#08080a' : '#ffc93c',
        eyes: !isImpact,
      });

      // Crisp white leading rim on the ink-black attacker silhouette during impact frame
      if (isImpact) {
        const w = 124 / Math.sqrt(aStretch);
        const h = 124 * aStretch;
        c.save();
        c.translate(ax, ground);
        c.transform(1, 0, -aLean, 1, 0, 0);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-w / 2 + 18, -h + 5);
        c.lineTo(w / 2 - 14, -h + 5);
        c.quadraticCurveTo(w / 2 - 4, -h + 5, w / 2 - 4, -h + 22);
        c.lineTo(w / 2 - 4, -h * 0.45);
        c.stroke();
        c.restore();
      }

      // Punching arm & glove
      drawFist(c, shoulderX, shoulderY, fistX, fistY, isImpact);

      // Blinding white contact starburst only during the impact frame
      if (isImpact) {
        drawContactFlash(c, contactX, contactY);
      }
    },
  },
});
