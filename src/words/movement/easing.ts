import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Easing',
  summary: 'Speeds up, then slows down',
  meaning:
    'Real things need time to get going and to stop. Easing starts slowly, moves fastest in the middle and settles gently, instead of moving at one constant speed.',
  ask: 'Use ease-in-out on the movement: start slowly, be fastest in the middle and settle gently at the end, instead of a constant speed.',
  right: ['Marks bunch up at both ends and spread in the middle', 'It settles without a jolt'],
  wrong: ['The same speed from start to stop (that is linear)', 'Going past the target (that is overshoot)'],
  searches:
    'ease in out curve smooth start stop linear robotic mechanical ui animation tween lerp speed interpolation cubic slow slow spacing',
  confusedWith: [
    'ease-in',
    'overshoot',
    'anticipation',
    'bounce',
    'slow-motion',
    'arcs',
    'staggered-timing',
    'acceleration',
    'smoothing',
  ],
  order: 5,
  picture: {
    kind: 'motion',
    background: '#365f91',
    loop: 2.6,
    still: 0.86,
    frames: [0.2, 0.55, 0.8, 1.05, 1.4],
    draw({ c, block, floor, clamp }, time, on) {
      floor(300);
      const curve = (amount: number) => {
        const t = clamp(amount);
        return !on ? t : t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      };
      const [from, to] = [110, 650];
      const x =
        from + (to - from) * (curve((time - 0.2) / 1.2) - (time > 1.9 ? clamp((time - 1.9) / 0.001) : 0));
      // Where it is at equal moments in time
      for (let i = 0; i <= 14; i++) {
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(from + (to - from) * curve(i / 14), 352, 9, 0, 7);
        c.fill();
      }
      for (const step of [2, 5, 7, 9, 12]) block(from + (to - from) * curve(step / 14), 300, { alpha: 0.2 });
      block(time > 1.9 ? from : x, 300);
      // The same thing as a curve
      c.strokeStyle = '#ffc93c';
      c.lineWidth = 8;
      c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i <= 60; i++) c.lineTo(from + (to - from) * (i / 60), 498 - 108 * curve(i / 60));
      c.stroke();
    },
  },
});
