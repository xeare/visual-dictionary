import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Ease out',
  summary: 'Starts fast, slows to a stop',
  meaning:
    'The move leaps away at full speed the instant it begins, then smoothly sheds speed into a gentle stop. It makes menus, dashes, and player actions feel immediately responsive without slamming abruptly into place.',
  ask: 'Use a cubic ease-out curve: launch immediately at full speed and decelerate smoothly over 0.2 to 0.4 seconds to a cushioned stop, instead of moving linearly or rebounding past the target.',
  right: [
    'Wide gaps at the start pack tighter toward the target',
    'The block glides into place with no abrupt jolt',
  ],
  wrong: [
    'Even spacing all the way across that slams to a dead stop (that is linear)',
    'Starting gently before it speeds up (that is easing)',
    'Rebounding back off the target (that is bounce)',
  ],
  searches:
    'ease out decelerate deceleration snappy responsive cushioned ui menu slide settle smooth stop tween cubic exponential fast start slow end dash panel glide brake',
  confusedWith: ['easing', 'ease-in', 'bounce', 'follow-camera', 'staggered-timing', 'count-up-numbers'],
  order: 7,
  picture: {
    kind: 'motion',
    background: '#5c2751',
    loop: 2.0,
    still: 0.52,
    frames: [0.1, 0.32, 0.52, 0.8, 1.2],
    draw({ c, block, floor, clamp }, time, on) {
      floor(300);
      const curve = (amount: number) => {
        const t = clamp(amount);
        return on ? 1 - (1 - t) ** 3 : t;
      };
      const [from, to] = [110, 650];
      const u = time > 1.75 ? 0 : clamp((time - 0.1) / 1.0);
      const x = from + (to - from) * curve(u);

      // Start and target markers
      c.strokeStyle = '#ffffff44';
      c.lineWidth = 4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(from, 200);
      c.lineTo(from, 300);
      c.stroke();

      c.strokeStyle = '#ffffffaa';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(to, 185);
      c.lineTo(to, 300);
      c.stroke();
      c.fillStyle = '#ffffffcc';
      c.beginPath();
      c.moveTo(to, 185);
      c.lineTo(to + 26, 198);
      c.lineTo(to, 211);
      c.closePath();
      c.fill();

      // Equal-time breadcrumb dots (every 0.1s)
      for (let i = 0; i <= 10; i++) {
        const step = i / 10;
        const dx = from + (to - from) * curve(step);
        c.fillStyle = step <= u + 0.001 ? '#ffffff' : '#ffffff45';
        c.beginPath();
        c.arc(dx, 352, 9, 0, Math.PI * 2);
        c.fill();
      }

      // Faint ghost blocks at equal-time steps already passed
      for (const step of [0.1, 0.25, 0.45, 0.7]) {
        if (u > step + 0.02) {
          block(from + (to - from) * curve(step), 300, { alpha: 0.22 });
        }
      }

      // Main yellow block
      block(x, 300);

      // Position-over-time curve
      c.strokeStyle = '#ffc93c';
      c.lineWidth = 8;
      c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i <= 60; i++) {
        const s = i / 60;
        c.lineTo(from + (to - from) * s, 496 - 108 * curve(s));
      }
      c.stroke();

      // Current-time marker on the curve
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(from + (to - from) * u, 496 - 108 * curve(u), 9, 0, Math.PI * 2);
      c.fill();
    },
  },
});
