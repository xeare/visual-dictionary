import { defineWord } from '../../dictionary/word';

const [startX, endX, baseY, blockSize, arcHeight] = [130, 630, 420, 86, 268];
const [leapStart, leapDuration] = [0.3, 1.2];
const ghosts = [0.225, 0.5, 0.775];

export default defineWord({
  name: 'Arcs',
  summary: 'Curved paths, not straight lines',
  meaning:
    'Living things almost never move in straight lines: arms swing, heads turn and jumps rise and fall along curves. Following smooth arcs makes motion feel natural instead of stiff and robotic.',
  ask: 'Move along smooth arcs: curve leaps, swings and limb paths through a clear middle bend and tilt slightly along the curve, instead of straight point-to-point lines.',
  right: ['Paths curve smoothly from start to finish', 'The body tilts gently along the curve'],
  wrong: [
    'Moving in a stiff straight line between poses',
    'Changing speed along a straight line (that is easing)',
    'A sharp corner at the peak instead of a round curve',
  ],
  searches:
    'arc curved path curve trajectory parabola parabolic jump leap swing robotic mechanical stiff straight line linear rigid organic natural animation principles',
  confusedWith: [
    'easing',
    'bounce',
    'follow-through',
    'apex-hang-time',
    'line-of-action',
    'swinging-blade',
    'trajectory-preview',
  ],
  order: 45,
  picture: {
    kind: 'motion',
    background: '#0f6f85',
    loop: 2.6,
    still: 0.9,
    frames: [0.2, 0.57, 0.9, 1.23, 1.65],
    draw({ c, block, clamp, mix }, time, on) {
      const baseCenterY = baseY - blockSize / 2;

      // Left and right pedestals anchored past the bottom edge
      for (const cx of [startX, endX]) {
        c.fillStyle = '#0004';
        c.beginPath();
        c.roundRect(cx - 64, baseY, 128, 900, [14, 14, 0, 0]);
        c.fill();
        c.fillStyle = '#ffffff45';
        c.fillRect(cx - 56, baseY, 112, 5);
      }

      const centerAt = (u: number): [number, number] => [
        mix(startX, endX, u),
        on ? baseCenterY - arcHeight * 4 * u * (1 - u) : baseCenterY,
      ];

      const tiltAt = (u: number) => {
        if (!on || u <= 0 || u >= 1) return 0;
        const dx = endX - startX;
        const dy = -arcHeight * 4 * (1 - 2 * u);
        return Math.atan2(dy, dx) * 0.36 * Math.sin(Math.PI * u) ** 0.35;
      };

      const drawAt = (u: number, alpha = 1) => {
        const [cx, cy] = centerAt(u);
        c.save();
        c.translate(cx, cy);
        c.rotate(tiltAt(u));
        block(0, blockSize / 2, { size: blockSize, alpha });
        c.restore();
      };

      // Faint ghost poses along the path so it reads clearly when paused
      for (const g of ghosts) drawAt(g, 0.24);

      // Dashed travel path between start and end centers
      c.save();
      c.strokeStyle = '#ffffffdd';
      c.lineWidth = 7.5;
      c.lineCap = 'round';
      c.setLineDash([14, 16]);
      c.beginPath();
      for (let i = 0; i <= 60; i++) {
        const [px, py] = centerAt(i / 60);
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.stroke();
      c.restore();

      // Start and end anchor markers
      c.fillStyle = '#fff';
      for (const anchor of [0, 1]) {
        const [ax, ay] = centerAt(anchor);
        c.beginPath();
        c.arc(ax, ay, 8, 0, Math.PI * 2);
        c.fill();
      }

      // Active yellow block
      const u = clamp((time - leapStart) / leapDuration);
      drawAt(u);
    },
  },
});
