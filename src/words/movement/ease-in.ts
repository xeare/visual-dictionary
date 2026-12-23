import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Ease in',
  summary: 'Starts slowly, then builds speed',
  meaning:
    'Motion begins gently from rest and accelerates toward the end, like a heavy train pulling out or an object starting to fall. Instead of snapping instantly to full speed, it ramps up smoothly into the finish.',
  ask: 'Use a cubic ease-in curve: start slowly from rest and accelerate smoothly into full speed at the end, instead of starting at constant linear speed or slowing down again.',
  right: [
    'Marks bunch tightly at the start and spread wider toward the end',
    'The curve stays flat at first, then climbs steeply',
  ],
  wrong: [
    'Evenly spaced marks from start to finish (that is linear)',
    'Slowing down again at the end (that is easing)',
    'Going past the target and swinging back (that is overshoot)',
  ],
  searches:
    'accelerate acceleration slow start cubic quadratic curve ramp up heavy launch tween speed buildup takeoff fall',
  confusedWith: ['easing', 'ease-out', 'overshoot'],
  order: 6,
  picture: {
    kind: 'motion',
    background: '#5b2c4f',
    loop: 2.6,
    still: 0.94,
    frames: [0.2, 0.5, 0.8, 1.1, 1.4],
    draw({ c, block, floor, clamp }, time, on) {
      floor(300);
      const curve = (amount: number) => {
        const t = clamp(amount);
        return on ? t ** 3 : t;
      };
      const [from, to] = [110, 650];
      const u = clamp((time - 0.2) / 1.2);
      const reset = time > 1.9;
      const x = from + (to - from) * curve(reset ? 0 : u);
      // Equal-time breadcrumbs (every 0.1s)
      for (let i = 0; i <= 12; i++) {
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(from + (to - from) * curve(i / 12), 352, 9, 0, 7);
        c.fill();
      }
      // Faint ghost positions at equal time steps
      for (const step of [2, 5, 8, 11]) {
        block(from + (to - from) * curve(step / 12), 300, { alpha: 0.2 });
      }
      block(x, 300);
      // Position curve over time
      c.strokeStyle = '#ffc93c';
      c.lineWidth = 8;
      c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i <= 60; i++) c.lineTo(from + (to - from) * (i / 60), 498 - 108 * curve(i / 60));
      c.stroke();
      // Current moment marker on the curve
      const markerU = reset ? 0 : u;
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(from + (to - from) * markerU, 498 - 108 * curve(markerU), 7, 0, 7);
      c.fill();
    },
  },
});
