import { defineWord } from '../../dictionary/word';
import { rect, hoop, line } from '../../pictures/sketch';

const crates: [x: number, level: number][] = [
  [260, 0],
  [380, 0],
  [500, 0],
  [320, 1],
  [440, 1],
  [380, 2],
];

export default defineWord({
  name: 'Physics jitter',
  summary: 'Stacked things tremble at rest',
  meaning:
    'Boxes that should lie still keep shaking, buzzing or slowly creeping apart, because the physics keeps pushing them out of each other and never settles.',
  ask: 'Fix the physics jitter: use a small fixed time step with more solver iterations, let resting objects fall asleep, and avoid stacking very heavy things on light ones. The "with" picture shows the problem.',
  right: ['After the fix, a stack comes to rest within a second', 'Resting objects do not move at all'],
  wrong: ['Piles that buzz forever', 'Uneven movement while traveling (that is jitter)'],
  searches:
    "boxes shaking stack unstable vibrating rigidbody buzzing objects won't stay still wobble pile trembling settle sleep crates",
  confusedWith: ['jitter', 'soft-body', 'active-ragdoll'],
  order: 130,
  picture: {
    kind: 'motion',
    background: '#8fa3b8',
    loop: 3,
    still: 1.1,
    frames: [0.3, 0.85, 1.4, 1.95, 2.5],
    draw({ c }, time, on) {
      rect(c, -900, 450, 3000, 900, '#3d4a59');
      const crate = (x: number, y: number, a: number, alpha: number) => {
        c.save();
        c.globalAlpha = alpha;
        c.translate(x, y);
        c.rotate(a);
        rect(c, -56, -56, 112, 112, '#7d4c22', 5);
        rect(c, -45, -45, 90, 90, '#c98a4a', 3);
        line(
          c,
          [
            [-38, -38],
            [38, 38],
          ],
          11,
          '#7d4c22',
        );
        c.restore();
      };
      const shiver = (i: number, t: number, level: number): [number, number, number] => {
        const strength = (1 + level) * 4;
        return [
          Math.sin(t * 17 + i * 2.1) * strength + Math.sin(t * 29 + i) * strength * 0.5,
          -Math.abs(Math.sin(t * 23 + i * 1.7)) * strength,
          Math.sin(t * 19 + i * 3.3) * 0.028 * (1 + level),
        ];
      };
      for (const back of on ? [0.12, 0.06, 0] : [0])
        for (const [i, [x, level]] of crates.entries()) {
          const [dx, dy, a] = on ? shiver(i, time - back, level) : [0, 0, 0];
          crate(x + dx, 394 - level * 113 + dy, a, back ? 0.28 : 1);
        }
      if (on)
        for (const [x, y, side] of [
          [290, 130, -1],
          [470, 130, 1],
          [205, 270, -1],
          [555, 270, 1],
        ] as const)
          for (const r of [0, 18])
            hoop(
              c,
              x - side * 20,
              y,
              34 + r,
              6,
              '#ffffffb0',
              side > 0 ? -0.6 : Math.PI - 0.6,
              side > 0 ? 0.6 : Math.PI + 0.6,
            );
    },
  },
});
