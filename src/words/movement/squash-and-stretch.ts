import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Squash and stretch',
  summary: 'Rubbery on impact',
  meaning:
    'The body stretches when it is fast and flattens when it hits, while keeping the same volume. It makes things feel soft and alive.',
  ask: 'Add squash and stretch: stretch when moving fast, flatten on impact, and keep the volume constant.',
  right: ['Wider whenever it gets shorter', 'Quick return to normal'],
  wrong: ['Just getting smaller', 'Staying squashed'],
  searches: 'bouncy rubber rubbery jelly squishy cartoon stiff alive elastic soft cute ball',
  confusedWith: ['overshoot', 'bounce', 'smear-frame', 'drag', 'rubber-hose', 'flattening', 'crouch'],
  order: 20,
  picture: {
    kind: 'motion',
    background: '#14735c',
    loop: 2.6,
    still: 0.05,
    frames: [0.03, 0.12, 0.434, 0.76, 0.867],
    draw({ block, floor, mix }, time, on) {
      const size = 104;
      floor(440);
      for (const [y, stretch] of [
        [150, 1],
        [300, 1.4],
        [440, 0.5],
      ] as const)
        block(240, y, { size, stretch: on ? stretch : 1, alpha: 0.3 });
      const bounce = (time % (2.6 / 3)) / (2.6 / 3);
      const height = 4 * bounce * (1 - bounce);
      const toFloor = Math.min(bounce, 1 - bounce);
      const stretch =
        toFloor < 0.08 ? mix(0.5, 1.18, toFloor / 0.08) : 1 + 0.42 * Math.abs(1 - 2 * bounce) ** 1.6;
      block(500, 440 - height * 270, { size, stretch: on ? stretch : 1 });
    },
  },
});
