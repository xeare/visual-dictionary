import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Follow-through',
  summary: 'Loose bits arrive late',
  meaning:
    'Hair, cloth and tails keep moving after the body stops, each part a little later than the one before.',
  ask: 'Add follow-through: hair, cloth and loose parts keep moving after the body stops, with the tips stopping last.',
  right: ['Loose parts lag, then swing past', 'Tips move last'],
  wrong: ['Everything stopping at once', 'The whole body wobbling (that is overshoot)'],
  searches: 'cloth hair cape scarf flowing drag lag tail secondary natural stiff loose flowy floaty smooth',
  confusedWith: ['overshoot', 'arcs', 'banking', 'drag', 'overlapping-action', 'recovery'],
  order: 40,
  picture: {
    kind: 'motion',
    background: '#b23a66',
    loop: 2.6,
    still: 1.45,
    frames: [1, 1.22, 1.32, 1.45, 1.8],
    draw({ c, block }, time, on) {
      const body = (t: number) =>
        380 + Math.max(-1, Math.min(1, Math.sin((t * Math.PI * 2) / 2.6) * 2.4)) * 215;
      for (let i = 13; i >= 1; i--) {
        c.fillStyle = i % 2 ? '#ffe08a' : '#ffc93c';
        c.beginPath();
        c.arc(body(on ? time - i * 0.05 : time), 150 + i * 25, 30 - i * 1.55, 0, 7);
        c.fill();
      }
      block(body(time), 172, { size: 108 });
    },
  },
});
