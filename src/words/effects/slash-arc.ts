import { defineWord } from '../../dictionary/word';
import { drawFigure, type Pose } from '../../pictures/figure';

type Point = [x: number, y: number];

const floorY = 462;
const originX = 304;
const figScale = 0.84;
const armR = 80;
const bladeWorldLen = 192;

const windAngle = -2.48;
const coilAngle = -2.62;
const endAngle = 0.44;
const settleAngle = 0.5;

const swingStart = 0.48;
const swingEnd = 0.72;
const fadeEnd = 1.08;

interface SwingState {
  pose: Pose;
  hand: Point;
  angle: number;
  tip: Point;
  dir: Point;
  lunge: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease01 = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function swingStateAt(time: number): SwingState {
  let angle: number;
  let lunge: number;

  if (time < 0.36) {
    angle = windAngle;
    lunge = 0;
  } else if (time < swingStart) {
    const u = ease01((time - 0.36) / (swingStart - 0.36));
    angle = lerp(windAngle, coilAngle, u);
    lunge = -0.08 * u;
  } else if (time < swingEnd) {
    const u = clamp01((time - swingStart) / (swingEnd - swingStart));
    const p =
      u < 0.44
        ? (u / 0.44) ** 1.75 * 0.4
        : 0.4 + (1 - ((1 - u) / 0.56) ** 2.15) * 0.6;
    angle = lerp(coilAngle, endAngle, p);
    lunge = lerp(-0.08, 1, ease01(Math.min(1, u * 1.15)));
  } else if (time < 1.12) {
    const u = ease01((time - swingEnd) / (1.12 - swingEnd));
    angle = lerp(endAngle, settleAngle, u);
    lunge = lerp(1, 0.94, u);
  } else if (time < 1.92) {
    const u = ease01((time - 1.12) / (1.92 - 1.12));
    angle = lerp(settleAngle, windAngle, u);
    lunge = lerp(0.94, 0, u);
  } else {
    angle = windAngle;
    lunge = 0;
  }

  const hip: Point = [lerp(-22, 42, lunge), lerp(-118, -98, lunge)];
  const lean = lerp(-0.18, 0.36, lunge);
  const feet: [Point, Point] = [
    [lerp(28, 100, lunge), -10],
    [lerp(-48, -64, lunge), -10],
  ];
  const shoulder: Point = [
    hip[0] + Math.sin(lean) * 74,
    hip[1] - Math.cos(lean) * 74,
  ];
  const dir: Point = [Math.cos(angle), Math.sin(angle)];
  const swordHandLocal: Point = [
    shoulder[0] + dir[0] * armR,
    shoulder[1] + dir[1] * armR,
  ];
  const offHandLocal: Point = [
    shoulder[0] + lerp(44, -58, clamp01(lunge)),
    shoulder[1] + lerp(28, 34, clamp01(lunge)),
  ];

  const hand: Point = [
    originX + swordHandLocal[0] * figScale,
    floorY + swordHandLocal[1] * figScale,
  ];
  const tip: Point = [
    hand[0] + dir[0] * bladeWorldLen,
    hand[1] + dir[1] * bladeWorldLen,
  ];

  return {
    pose: { hip, lean, feet, hands: [swordHandLocal, offHandLocal] },
    hand,
    angle,
    tip,
    dir,
    lunge,
  };
}

function drawSword(c: CanvasRenderingContext2D, hand: Point, angle: number) {
  c.save();
  c.translate(hand[0], hand[1]);
  c.rotate(angle);

  // Dark grip & round bronze pommel
  c.fillStyle = '#382520';
  c.strokeStyle = '#17130f';
  c.lineWidth = 3.2;
  c.beginPath();
  c.roundRect(-24, -5, 42, 10, 4);
  c.fill();
  c.stroke();

  c.fillStyle = '#c89b4b';
  c.beginPath();
  c.arc(-25, 0, 7, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  // Sleek steel blade (+y is the leading cutting edge in clockwise swing)
  c.beginPath();
  c.moveTo(20, -6.5);
  c.lineTo(154, -5);
  c.quadraticCurveTo(178, -4.5, bladeWorldLen, -1);
  c.quadraticCurveTo(176, 8, 150, 9.5);
  c.lineTo(20, 8.5);
  c.closePath();
  c.fillStyle = '#8da3b8';
  c.fill();

  // Bright polished leading bevel along the cutting edge
  c.beginPath();
  c.moveTo(20, 0.5);
  c.lineTo(156, 0.5);
  c.lineTo(bladeWorldLen, -1);
  c.quadraticCurveTo(176, 8, 150, 9.5);
  c.lineTo(20, 8.5);
  c.closePath();
  c.fillStyle = '#eef6fc';
  c.fill();

  // Blade outline
  c.beginPath();
  c.moveTo(20, -6.5);
  c.lineTo(154, -5);
  c.quadraticCurveTo(178, -4.5, bladeWorldLen, -1);
  c.quadraticCurveTo(176, 8, 150, 9.5);
  c.lineTo(20, 8.5);
  c.closePath();
  c.strokeStyle = '#17130f';
  c.lineWidth = 3.2;
  c.lineJoin = 'round';
  c.stroke();

  // Bronze crossguard
  c.fillStyle = '#d4a64e';
  c.strokeStyle = '#17130f';
  c.lineWidth = 3.2;
  c.beginPath();
  c.roundRect(14, -18, 10, 36, 4);
  c.fill();
  c.stroke();

  c.restore();
}

interface ArcSample {
  tip: Point;
  dir: Point;
  u: number;
}

function sampleArc(tTail: number, tHead: number, steps: number): ArcSample[] {
  const samples: ArcSample[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const st = swingStateAt(lerp(tTail, tHead, u));
    samples.push({ tip: st.tip, dir: st.dir, u });
  }
  return samples;
}

function drawCrescentRibbon(
  c: CanvasRenderingContext2D,
  samples: ArcSample[],
  options: {
    uStart: number;
    uEnd: number;
    outerPush: number;
    innerOffset: number;
    maxWidth: number;
    color: string;
    rippleAmp?: number;
    rippleFreq?: number;
    ripplePhase?: number;
    tipLead?: number;
  },
) {
  const {
    uStart,
    uEnd,
    outerPush,
    innerOffset,
    maxWidth,
    color,
    rippleAmp = 0,
    rippleFreq = 18,
    ripplePhase = 0,
    tipLead = 0,
  } = options;
  if (uEnd - uStart < 0.03 || maxWidth < 0.5) return;

  const sub: { out: Point; inn: Point }[] = [];
  const count = 42;
  for (let i = 0; i <= count; i++) {
    const v = i / count;
    const u = lerp(uStart, uEnd, v);
    const idx = u * (samples.length - 1);
    const i0 = Math.floor(idx);
    const i1 = Math.min(samples.length - 1, i0 + 1);
    const frac = idx - i0;
    const a = samples[i0]!;
    const b = samples[i1]!;

    const tx = lerp(a.tip[0], b.tip[0], frac);
    const ty = lerp(a.tip[1], b.tip[1], frac);
    const dx = lerp(a.dir[0], b.dir[0], frac);
    const dy = lerp(a.dir[1], b.dir[1], frac);
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    // Tangent pointing forward in the clockwise swing direction
    const tangX = -uy;
    const tangY = ux;

    const profile = Math.pow(v, 0.72) * Math.pow(1 - v, 0.25) * 1.44;
    const swell = outerPush * Math.sin(v * Math.PI) ** 0.75;
    const ripple =
      rippleAmp > 0
        ? 1 - rippleAmp * (0.5 + 0.5 * Math.sin(v * rippleFreq + ripplePhase)) * (1 - v * 0.4)
        : 1;
    const width = Math.max(0, maxWidth * profile * ripple);
    const lead = tipLead * Math.pow(v, 3.2);

    const ox = tx + ux * (swell - innerOffset * profile) + tangX * lead;
    const oy = ty + uy * (swell - innerOffset * profile) + tangY * lead;
    const ix = ox - ux * width;
    const iy = oy - uy * width;
    sub.push({ out: [ox, oy], inn: [ix, iy] });
  }

  const first = sub[0];
  if (!first) return;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(first.out[0], first.out[1]);
  for (let i = 1; i < sub.length; i++) {
    const pt = sub[i]!;
    c.lineTo(pt.out[0], pt.out[1]);
  }
  for (let i = sub.length - 1; i >= 0; i--) {
    const pt = sub[i]!;
    c.lineTo(pt.inn[0], pt.inn[1]);
  }
  c.closePath();
  c.fill();
}

function drawSlashArc(c: CanvasRenderingContext2D, time: number, layer: 'body' | 'rim') {
  if (time <= swingStart + 0.008 || time >= fadeEnd) return;

  const swinging = time <= swingEnd;
  const swingU = clamp01((time - swingStart) / (swingEnd - swingStart));
  const fade = swinging ? 0 : clamp01((time - swingEnd) / (fadeEnd - swingEnd));

  const tHead = Math.min(time, swingEnd);
  const tTail = swinging
    ? swingStart + 0.02 * swingU * swingU
    : lerp(swingStart + 0.02, swingEnd - 0.025, 1 - (1 - fade) ** 1.45);

  if (tHead - tTail < 0.012) return;

  const alpha = swinging ? Math.min(1, swingU * 4.2) : (1 - fade) ** 1.08;
  const widthScale = swinging
    ? lerp(0.56, 1, Math.min(1, swingU * 1.35))
    : lerp(1, 0.44, fade);
  const samples = sampleArc(tTail, tHead, 52);

  c.save();

  if (layer === 'body') {
    // 1. Soft luminous cyan aura behind the cutting curve
    c.globalCompositeOperation = 'lighter';
    drawCrescentRibbon(c, samples, {
      uStart: 0.02,
      uEnd: 1,
      outerPush: 28 * widthScale,
      innerOffset: -10 * widthScale,
      maxWidth: 126 * widthScale,
      color: `rgba(0, 178, 255, ${(0.2 * alpha).toFixed(3)})`,
      tipLead: 12,
    });
    drawCrescentRibbon(c, samples, {
      uStart: 0.04,
      uEnd: 1,
      outerPush: 19 * widthScale,
      innerOffset: -4 * widthScale,
      maxWidth: 82 * widthScale,
      color: `rgba(48, 232, 255, ${(0.26 * alpha).toFixed(3)})`,
      tipLead: 14,
    });

    // 2. Main crescent fill: deep azure eroded wake -> electric cyan -> bright turquoise
    c.globalCompositeOperation = 'source-over';
    const rippleGrow = swinging ? lerp(0.08, 0.28, swingU) : lerp(0.28, 0.82, fade);
    drawCrescentRibbon(c, samples, {
      uStart: 0,
      uEnd: 0.99,
      outerPush: 11 * widthScale,
      innerOffset: 0,
      maxWidth: 136 * widthScale,
      color: `rgba(8, 124, 255, ${(0.34 * alpha * (1 - fade * 0.35)).toFixed(3)})`,
      rippleAmp: rippleGrow,
      rippleFreq: 18,
      ripplePhase: fade * 4.5 + 0.5,
      tipLead: 8,
    });
    drawCrescentRibbon(c, samples, {
      uStart: 0.03,
      uEnd: 1,
      outerPush: 12 * widthScale,
      innerOffset: 0,
      maxWidth: 100 * widthScale,
      color: `rgba(20, 212, 255, ${(0.64 * alpha * (1 - fade * 0.25)).toFixed(3)})`,
      rippleAmp: rippleGrow * 0.65,
      rippleFreq: 22,
      ripplePhase: fade * 6 + 2.1,
      tipLead: 11,
    });
    drawCrescentRibbon(c, samples, {
      uStart: 0.06,
      uEnd: 1,
      outerPush: 12.5 * widthScale,
      innerOffset: 0,
      maxWidth: 60 * widthScale,
      color: `rgba(108, 248, 255, ${(0.86 * alpha * (1 - fade * 0.15)).toFixed(3)})`,
      rippleAmp: rippleGrow * 0.3,
      rippleFreq: 16,
      ripplePhase: fade * 4,
      tipLead: 13,
    });

    // 3. Streaky inner erosion wisps curving along the arc (stay crisp as the fill erodes)
    c.globalCompositeOperation = 'lighter';
    const streaks = [
      { u0: 0.02, u1: 0.74, offset: 72, w: 9.5, a: 0.48, col: '48, 216, 255' },
      { u0: 0.12, u1: 0.89, offset: 46, w: 8.5, a: 0.64, col: '132, 248, 255' },
      { u0: 0.2, u1: 0.95, offset: 26, w: 6.5, a: 0.78, col: '214, 254, 255' },
      { u0: 0.06, u1: 0.58, offset: 96, w: 7.5, a: 0.38, col: '28, 176, 255' },
      { u0: 0.32, u1: 0.98, offset: 58, w: 5.5, a: 0.56, col: '112, 240, 255' },
    ];
    for (const s of streaks) {
      const shift = fade * 0.16;
      const u0 = Math.min(0.92, s.u0 + shift);
      const u1 = Math.min(1, s.u1 + shift * 0.3);
      if (u1 - u0 < 0.06) continue;
      drawCrescentRibbon(c, samples, {
        uStart: u0,
        uEnd: u1,
        outerPush: 10 * widthScale,
        innerOffset: s.offset * widthScale,
        maxWidth: s.w * widthScale,
        color: `rgba(${s.col}, ${(s.a * alpha).toFixed(3)})`,
        tipLead: 10,
      });
    }
  } else {
    // Razor-sharp white-hot outer cutting edge drawn cleanly at the front of the arc
    c.globalCompositeOperation = 'lighter';
    drawCrescentRibbon(c, samples, {
      uStart: lerp(0.08, 0.2, fade),
      uEnd: 1,
      outerPush: 13 * widthScale,
      innerOffset: 0,
      maxWidth: 28 * widthScale,
      color: `rgba(218, 253, 255, ${(0.92 * alpha).toFixed(3)})`,
      tipLead: 15,
    });
    c.globalCompositeOperation = 'source-over';
    drawCrescentRibbon(c, samples, {
      uStart: lerp(0.11, 0.26, fade),
      uEnd: 1,
      outerPush: 13.5 * widthScale,
      innerOffset: 0,
      maxWidth: 12 * widthScale,
      color: `rgba(255, 255, 255, ${(0.98 * alpha).toFixed(3)})`,
      tipLead: 16,
    });
  }

  c.restore();
}

export default defineWord({
  name: 'Slash arc',
  summary: 'Bright crescent sweeps a blade swing',
  meaning:
    'A stylized crescent of bright light sweeps along the path of a melee swing, sharpest on the outer cutting edge and fading inward. It makes the strike reach, speed and direction readable at a glance.',
  ask: 'Add a slash arc to the melee swing: a tapered glowing crescent sharpest on the outer cutting edge, eroding inward in streaks and vanishing within 0.25 seconds, without stretching the weapon.',
  right: [
    'Crisp, bright outer cutting edge tapering to pointed crescent tips',
    'Inner edge softens and erodes in curved streaks along the swing',
    'Matches the weapon reach and disappears shortly after follow-through',
  ],
  wrong: [
    'A uniform fading ribbon behind any moving point (that is a trail)',
    'Stretching the physical weapon itself for a frame (that is a smear frame)',
    'A full expanding ring radiating from impact (that is a shockwave)',
    'A flat, muddy arc that lingers long after the swing stops',
  ],
  searches:
    'sword slash swipe swoosh swish melee cleave katana blade arc crescent anime combat vfx strike hollow knight hades zelda devil may cry',
  confusedWith: ['trail', 'smear-frame', 'shockwave'],
  order: 11,
  picture: {
    kind: 'motion',
    background: '#21121c',
    loop: 2.1,
    still: 0.685,
    frames: [0.22, 0.585, 0.685, 0.8, 1.52],
    draw(pen, time, on) {
      const { c, floor } = pen;
      floor(floorY);

      const st = swingStateAt(time);

      // Subtle grounded shadow under the fighter (identical in without & with)
      c.save();
      c.fillStyle = 'rgba(0, 0, 0, 0.28)';
      c.beginPath();
      const shadowX = originX + lerp(-8, 24, st.lunge) * figScale;
      const shadowW = lerp(74, 108, clamp01(st.lunge)) * figScale;
      c.ellipse(shadowX, floorY + 2, shadowW, 11, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();

      // Main crescent energy body behind the fighter & blade
      if (on) drawSlashArc(c, time, 'body');

      // Fighter figure (pose 100% identical between without & with)
      c.save();
      c.translate(originX, floorY);
      c.scale(figScale, figScale);
      drawFigure(pen, st.pose);
      c.restore();

      // Intact steel sword (100% identical between without & with)
      drawSword(c, st.hand, st.angle);

      // Blinding razor-white outer cutting rim
      if (on) drawSlashArc(c, time, 'rim');
    },
  },
});
