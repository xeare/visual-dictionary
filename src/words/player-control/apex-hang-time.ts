import { defineWord } from '../../dictionary/word';

const [startX, endX, groundY, blockSize, peakHeight] = [115, 645, 420, 80, 278];
const [jumpStart, durOff, durOn] = [0.25, 0.86, 1.36];
const dotStep = 0.11;

export default defineWord({
  name: 'Apex hang time',
  summary: 'Hangs briefly at the jump peak',
  meaning:
    'Lowering gravity for a split second at the top of a jump makes the character hang across the crest before falling briskly. That extra beat gives players crisp air control and makes platformer jumps feel forgiving instead of stiff.',
  ask: 'Add apex hang time to jumps: cut gravity to 40 to 55 percent when vertical speed nears zero, add a slight air-control boost, then restore full gravity on descent rather than staying slow throughout.',
  right: [
    'The jump flattens into a brief crest at the top',
    'Equal-time marks cluster near the peak before a brisk fall',
  ],
  wrong: [
    'A sharp peak that drops immediately with no hang',
    'Low gravity during the whole jump so falling feels sluggish',
    'Jumping after walking off a ledge (that is coyote time)',
  ],
  searches:
    'apex hang time jump peak gravity platformer celeste hollow knight mario air control crest hover top parabola stiff jump feel forgiving',
  confusedWith: ['arcs', 'coyote-time', 'variable-jump-height', 'fall-gravity', 'glide'],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#942b33',
    loop: 2.4,
    still: 0.84,
    frames: [0.3, 0.54, 0.84, 1.03, 1.65],
    draw({ c, block, clamp, mix }, time, on) {
      const dur = on ? durOn : durOff;
      const baseCenterY = groundY - blockSize / 2;
      const peakCenterY = baseCenterY - peakHeight;

      // Left takeoff ledge and right landing ledge
      c.fillStyle = '#3b0f16';
      c.fillRect(-100, groundY, 285, 200);
      c.fillRect(575, groundY, 285, 200);
      c.fillStyle = '#ffffff45';
      c.fillRect(-100, groundY, 285, 5);
      c.fillRect(575, groundY, 285, 5);

      // Subtle peak reference line so the flat crest vs single-point peak reads at a glance
      c.save();
      c.strokeStyle = '#ffffff30';
      c.lineWidth = 3;
      c.setLineDash([8, 12]);
      c.beginPath();
      c.moveTo(startX, peakCenterY);
      c.lineTo(endX, peakCenterY);
      c.stroke();
      c.restore();

      const posAtProgress = (rawU: number): [number, number] => {
        const u = clamp(rawU);
        const ux = on ? u + 0.045 * Math.sin(2 * Math.PI * u) : u;
        const x = mix(startX, endX, ux);
        const h = on ? 1 - Math.abs(2 * u - 1) ** 4.5 : 4 * u * (1 - u);
        return [x, groundY - peakHeight * h];
      };

      const posAtTime = (t: number): [number, number] => posAtProgress((t - jumpStart) / dur);

      // Faint overlapping hover ghosts along the apex plateau when on
      if (on) {
        for (const t of [0.64, 0.86, 1.08]) {
          const [gx, gy] = posAtTime(t);
          block(gx, gy, { size: blockSize, alpha: 0.24 });
        }
      }

      // Smooth jump path curve through block center
      c.save();
      c.strokeStyle = '#ffffffb0';
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i <= 72; i++) {
        const [px, py] = posAtProgress(i / 72);
        const cy = py - blockSize / 2;
        if (i === 0) c.moveTo(px, cy);
        else c.lineTo(px, cy);
      }
      c.stroke();
      c.restore();

      // Equal-time breadcrumb dots along the jump curve
      for (let t = jumpStart; t <= jumpStart + dur + 0.001; t += dotStep) {
        const [dx, dy] = posAtTime(t);
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(dx, dy - blockSize / 2, 8.5, 0, Math.PI * 2);
        c.fill();
      }

      // Active yellow block
      const [bx, by] = posAtTime(time);
      block(bx, by, { size: blockSize });
    },
  },
});
