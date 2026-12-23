import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Overshoot',
  summary: 'Goes past, then settles',
  meaning:
    'It passes the target, comes back and settles. Great for menus popping in and weapons snapping back to rest.',
  ask: 'Add overshoot: go slightly past the target, then swing back and settle within one or two swings.',
  right: ['Passes the target once or twice', 'Each swing smaller than the last'],
  wrong: ['Rebounding off the target (that is bounce)', 'Endless wobble'],
  searches:
    'snappy springy spring pop poppy elastic bouncy wobble settle ui menu lively satisfying boing stiff',
  confusedWith: ['ease-in', 'follow-through', 'anticipation', 'bounce', 'banking', 'smoothing'],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#1f55c8',
    loop: 2.6,
    still: 0.66,
    frames: [0.45, 0.56, 0.66, 0.97, 1.7],
    draw({ c, block, floor, ease, mix }, time, on) {
      const progress = (t: number) =>
        t < 0 ? 0 : on ? 1 - Math.exp(-3.6 * t) * Math.cos(10 * t) : ease(t / 0.45);
      const at = (amount: number) => mix(110, 500, amount);
      c.fillStyle = '#fff';
      c.fillRect(496, 40, 8, 330);
      floor(370);
      // The path so far, drawn downward over time
      c.strokeStyle = '#fff';
      c.lineWidth = 9;
      c.lineJoin = c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i <= 150; i++) c.lineTo(at(progress((i / 150) * 1.7)), 392 + i * 0.72);
      c.stroke();
      if (on) block(at(progress(0.31)), 370, { alpha: 0.32 });
      block(at(progress(time - 0.35) * (1 - ease((time - 2.3) / 0.28))), 370);
    },
  },
});
