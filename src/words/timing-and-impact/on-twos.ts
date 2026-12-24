import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'On twos',
  summary: 'Choppy like hand-drawn',
  meaning:
    'The character only changes pose 12 times a second while the camera and world stay smooth. It feels hand-made and crisp.',
  ask: 'Animate it on twos: 12 held poses a second with no blending between them, while the camera and world stay smooth.',
  right: ['Held poses that snap to the next', 'A smooth world around it'],
  wrong: ['The whole game stuttering', 'Blending between the poses'],
  searches:
    'choppy stop motion hand drawn anime spiderverse spider-verse stepped frames low framerate stutter crisp claymation',
  confusedWith: ['hit-stop', 'slow-motion', 'held-pose', 'jitter', 'claymation', 'typewriter-text'],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#4d6f8f',
    loop: 1.3,
    still: 0.5,
    frames: [0.24, 0.29, 0.34, 0.39, 0.44],
    draw({ block, floor, mix }, time, on) {
      floor(430);
      const poses = 9;
      const pose = (u: number) =>
        [mix(90, 670, u), 430 - 4 * u * (1 - u) * 250, { size: 84, lean: (u - 0.5) * -0.5 }] as const;
      const progress = Math.min(1, time / 1.05);
      if (!on) return block(...pose(progress));
      for (let i = 0; i <= poses; i++) {
        const [x, y, shape] = pose(i / poses);
        block(x, y, { ...shape, alpha: 0.3 });
      }
      block(...pose(Math.floor(Math.min(0.999, progress) * (poses + 1)) / poses));
    },
  },
});
