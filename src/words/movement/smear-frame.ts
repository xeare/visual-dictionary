import { defineWord } from '../../dictionary/word';

const [ground, startAngle, endAngle, restAngle] = [456, -2.35, 0.11, -0.34];
const [snapStart, snapEnd] = [0.56, 0.7];

function drawMallet(c: CanvasRenderingContext2D, px: number, py: number, angle: number, ghost = false) {
  c.save();
  c.translate(px, py);
  c.rotate(angle);

  if (ghost) {
    c.globalAlpha = 0.16;
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.roundRect(14, -9, 178, 18, 8);
    c.roundRect(186, -46, 90, 92, 16);
    c.fill();
    c.restore();
    return;
  }

  // Wooden handle
  c.fillStyle = '#d4954a';
  c.strokeStyle = '#17130f';
  c.lineWidth = 5;
  c.beginPath();
  c.roundRect(14, -10, 178, 20, 8);
  c.fill();
  c.stroke();

  // Handle grip
  c.fillStyle = '#5c3720';
  c.beginPath();
  c.roundRect(-2, -13, 38, 26, 9);
  c.fill();
  c.stroke();

  // Mallet head
  c.beginPath();
  c.roundRect(186, -46, 90, 92, 16);
  c.fillStyle = '#ff4f42';
  c.fill();

  c.save();
  c.clip();
  // Shaded inner edge and bright outer highlight
  c.fillStyle = '#d6362b';
  c.fillRect(186, -46, 18, 92);
  c.fillStyle = '#ff857a';
  c.fillRect(248, -46, 14, 92);
  // Cream striking caps on both ends of the head
  c.fillStyle = '#fff4df';
  c.fillRect(186, -46, 90, 15);
  c.fillRect(186, 31, 90, 15);
  c.strokeStyle = '#17130f';
  c.lineWidth = 3.5;
  c.beginPath();
  c.moveTo(186, -31);
  c.lineTo(276, -31);
  c.moveTo(186, 31);
  c.lineTo(276, 31);
  c.stroke();
  c.restore();

  c.strokeStyle = '#17130f';
  c.lineWidth = 5.5;
  c.beginPath();
  c.roundRect(186, -46, 90, 92, 16);
  c.stroke();

  c.restore();
}

function drawTaperedArc(
  c: CanvasRenderingContext2D,
  px: number,
  py: number,
  rMid: number,
  halfWidth: number,
  from: number,
  to: number,
  color: string,
) {
  const steps = 28;
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const a = from + (to - from) * u;
    const w = halfWidth * Math.sin(u * Math.PI) ** 0.65;
    const r = rMid + w;
    if (i === 0) c.moveTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
    else c.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
  }
  for (let i = steps; i >= 0; i--) {
    const u = i / steps;
    const a = from + (to - from) * u;
    const w = halfWidth * Math.sin(u * Math.PI) ** 0.65;
    const r = rMid - w;
    c.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
  }
  c.closePath();
  c.fill();
}

function drawSmear(
  c: CanvasRenderingContext2D,
  px: number,
  py: number,
  tailAngle: number,
  headAngle: number,
) {
  const span = headAngle - tailAngle;
  const pt = (r: number, a: number): [number, number] => [px + Math.cos(a) * r, py + Math.sin(a) * r];

  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';

  // 1. Sleek stretched wooden handle wedge (stays clear of the yellow block)
  const handleTail = tailAngle + span * 0.36;
  c.fillStyle = '#d4954a';
  c.strokeStyle = '#17130f';
  c.lineWidth = 4.5;
  c.beginPath();
  c.moveTo(...pt(188, handleTail));
  c.arc(px, py, 188, handleTail, headAngle);
  c.lineTo(...pt(30, headAngle));
  c.arc(px, py, 30, headAngle, headAngle - Math.min(0.28, span * 0.14), true);
  c.lineTo(...pt(108, handleTail + span * 0.24));
  c.lineTo(...pt(138, handleTail + span * 0.06));
  c.lineTo(...pt(164, handleTail + span * 0.22));
  c.closePath();
  c.fill();
  c.stroke();

  if (span > 0.35) {
    drawTaperedArc(c, px, py, 142, 6, handleTail + span * 0.12, headAngle - 0.06, '#f0bc74');
  }

  // Handle grip at leading edge
  c.save();
  c.translate(px, py);
  c.rotate(headAngle);
  c.fillStyle = '#5c3720';
  c.strokeStyle = '#17130f';
  c.lineWidth = 4.5;
  c.beginPath();
  c.roundRect(-2, -13, 38, 26, 9);
  c.fill();
  c.stroke();
  c.restore();

  // 2. Massive solid-edged curved smear of the mallet head
  const [rIn, rOut] = [186, 278];
  const nose = Math.min(0.05, span * 0.1);
  const outerSteps = 34;

  const traceHeadSmear = () => {
    c.beginPath();
    // Outer sweeping arc with slight outward cartoon energy bulge
    for (let i = 0; i <= outerSteps; i++) {
      const u = i / outerSteps;
      const a = tailAngle + span * u;
      const r = rOut + 6 * Math.sin(u * Math.PI);
      if (i === 0) c.moveTo(...pt(r, a));
      else c.lineTo(...pt(r, a));
    }
    // Crisp rounded leading cap matching the mallet head
    const midR = (rIn + rOut) / 2;
    c.quadraticCurveTo(...pt(rOut - 4, headAngle + nose * 1.25), ...pt(midR, headAngle + nose * 1.35));
    c.quadraticCurveTo(...pt(rIn + 4, headAngle + nose * 1.25), ...pt(rIn, headAngle));
    // Inner sweeping arc back toward trailing teeth
    const innerEnd = tailAngle + span * 0.08;
    c.arc(px, py, rIn, headAngle, innerEnd, true);
    // Sleek curved cartoon trailing speed-teeth
    const teeth: [r: number, a: number, ctrlR: number, ctrlA: number][] = [
      [rIn + 15, tailAngle + span * 0.36, rIn + 8, tailAngle + span * 0.22],
      [rIn + 31, tailAngle + span * 0.02, rIn + 23, tailAngle + span * 0.19],
      [rIn + 48, tailAngle + span * 0.31, rIn + 40, tailAngle + span * 0.17],
      [rIn + 65, tailAngle + span * 0.04, rIn + 56, tailAngle + span * 0.17],
      [rIn + 78, tailAngle + span * 0.32, rIn + 71, tailAngle + span * 0.18],
      [rOut, tailAngle, rOut - 7, tailAngle + span * 0.16],
    ];
    for (const [r, a, cr, ca] of teeth) c.quadraticCurveTo(...pt(cr, ca), ...pt(r, a));
    c.closePath();
  };

  traceHeadSmear();
  c.fillStyle = '#ff4f42';
  c.fill();

  // Crisp stylized inner smear bands clipped cleanly inside the head smear
  c.save();
  traceHeadSmear();
  c.clip();

  // Darker inner red band
  c.strokeStyle = '#d6362b';
  c.lineWidth = 22;
  c.beginPath();
  c.arc(px, py, rIn + 7, tailAngle, headAngle + nose);
  c.stroke();

  // Bold stretched cream-white streaks (smeared striking caps)
  if (span > 0.35) {
    drawTaperedArc(c, px, py, 256, 11, tailAngle + span * 0.06, headAngle - 0.14, '#fff4df');
    drawTaperedArc(c, px, py, 212, 8.5, tailAngle + span * 0.16, headAngle - 0.16, '#fff4df');
    drawTaperedArc(c, px, py, 235, 5, tailAngle + span * 0.1, headAngle - 0.12, '#ff9c92');
  }

  // Crisp solid cream leading striking face
  const capBack = headAngle - Math.min(0.13, span * 0.24);
  c.fillStyle = '#fff4df';
  c.beginPath();
  c.moveTo(...pt(rOut + 14, capBack));
  c.arc(px, py, rOut + 14, capBack, headAngle + nose * 2);
  c.arc(px, py, rIn - 10, headAngle + nose * 2, capBack, true);
  c.closePath();
  c.fill();

  c.strokeStyle = '#17130f';
  c.lineWidth = 3.8;
  c.beginPath();
  c.moveTo(...pt(rIn - 2, capBack));
  c.lineTo(...pt(rOut + 10, capBack));
  c.stroke();

  // Fine dark comic motion lines extending forward from the trailing notch valleys
  if (span > 0.5) {
    c.strokeStyle = '#17130f';
    c.lineWidth = 2.6;
    for (const [r, startU, endU] of [
      [rIn + 15, 0.36, 0.56],
      [rIn + 48, 0.31, 0.52],
      [rIn + 78, 0.32, 0.54],
    ] as const) {
      c.beginPath();
      c.arc(px, py, r, tailAngle + span * startU, tailAngle + span * endU);
      c.stroke();
    }
  }
  c.restore();

  // Bold cartoon ink outline around the whole smear
  traceHeadSmear();
  c.strokeStyle = '#17130f';
  c.lineWidth = 5.5;
  c.stroke();

  c.restore();
}

export default defineWord({
  name: 'Smear frame',
  summary: 'Fast move stretches for one frame',
  meaning:
    'During a very fast swing or dash, the moving shape stretches into one solid, curved streak across its whole path for a frame or two. It connects start to end so extreme speed reads cleanly without blurring.',
  ask: 'Add a smear frame on the fastest 1 or 2 frames of the swing: stretch the moving shape into a solid-edged curved streak bridging start to end, not a soft camera blur.',
  right: [
    'Appears only for one or two peak-speed frames',
    'Crisp, solid edges bridging start pose to end pose',
  ],
  wrong: [
    'Soft, fuzzy blending on every moving frame (that is motion blur)',
    'A separate fading ribbon behind an unstretched object (that is a trail)',
    'Holding the smear too long so it looks misshapen',
  ],
  searches:
    'smear smears frame frames cartoon anime fighting sword swing slash fast whip snap stretch streak stylized hand drawn choppy stutter arc looney tunes',
  confusedWith: ['motion-blur', 'squash-and-stretch', 'trail', 'slash-arc', 'afterimage'],
  order: 25,
  picture: {
    kind: 'motion',
    background: '#283344',
    loop: 2.2,
    still: 0.63,
    frames: [0.2, 0.52, 0.63, 0.76, 1.32],
    draw({ c, block, floor, ease, mix }, time, on) {
      floor(ground);

      // Wind-up hold, tiny launch, explosive snap swing, impact hold, settle, slow reset
      let angle: number;
      let lean: number;
      if (time < 0.48) {
        angle = startAngle;
        lean = -0.14;
      } else if (time < snapStart) {
        const u = ease((time - 0.48) / (snapStart - 0.48));
        angle = mix(startAngle, -2.12, u);
        lean = mix(-0.14, -0.09, u);
      } else if (time < snapEnd) {
        const u = (time - snapStart) / (snapEnd - snapStart);
        angle = mix(-2.12, endAngle, u);
        lean = mix(-0.09, 0.18, u);
      } else if (time < 0.96) {
        angle = endAngle;
        lean = 0.18;
      } else if (time < 1.35) {
        const u = ease((time - 0.96) / 0.39);
        angle = mix(endAngle, restAngle, u);
        lean = mix(0.18, 0.04, u);
      } else if (time < 2.02) {
        const u = ease((time - 1.35) / 0.67);
        angle = mix(restAngle, startAngle, u);
        lean = mix(0.04, -0.14, u);
      } else {
        angle = startAngle;
        lean = -0.14;
      }

      const bx = 326;
      const py = ground - 76;
      const pivotX = (l: number) => bx + 48 + l * 62;
      const px = pivotX(lean);

      // Subtle start & end guide silhouettes when on, so paused view shows what the smear bridges
      if (on) {
        drawMallet(c, pivotX(-0.14), py, startAngle, true);
        drawMallet(c, pivotX(0.18), py, endAngle, true);
      }

      block(bx, ground, { size: 116, lean });

      const inSnap = time >= snapStart && time <= snapEnd;
      if (on && inSnap) {
        const u = (time - snapStart) / (snapEnd - snapStart);
        const headAngle = mix(-2.12, endAngle, Math.min(1, u * 1.92));
        const tailAngle = mix(startAngle, endAngle, Math.max(0, (u - 0.52) / 0.48) ** 1.4);
        if (headAngle - tailAngle > 0.26) {
          drawSmear(c, px, py, tailAngle, headAngle);
        } else {
          drawMallet(c, px, py, angle);
        }
      } else {
        drawMallet(c, px, py, angle);
      }

      // Hand gripping the handle
      c.fillStyle = '#ffc93c';
      c.strokeStyle = '#17130f';
      c.lineWidth = 4.5;
      c.beginPath();
      c.arc(px, py, 16, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    },
  },
});
