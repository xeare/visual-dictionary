import { defineWord } from '../../dictionary/word';
import { linkedPoints, record } from '../../pictures/simulation';

// Head, neck, hip, then elbow and hand, knee and foot for each side
const start = [
  [250, 60],
  [250, 100],
  [250, 180],
  [225, 136],
  [215, 178],
  [275, 136],
  [290, 178],
  [240, 236],
  [236, 292],
  [262, 236],
  [266, 292],
];
const bones: [number, number][] = [
  [0, 1],
  [1, 2],
  [1, 3],
  [3, 4],
  [1, 5],
  [5, 6],
  [2, 7],
  [7, 8],
  [2, 9],
  [9, 10],
];
const far = (a: number, b: number) =>
  Math.hypot(start[a]![0]! - start[b]![0]!, start[a]![1]! - start[b]![1]!);
const stairs = (x: number) => (x < 300 ? 302 : x < 390 ? 350 : x < 480 ? 398 : 446);

function fall(stiff: boolean) {
  const pairs: [number, number, number, number][] = bones.map(([a, b]) => [a, b, far(a, b), 1]);
  if (stiff)
    for (let a = 0; a < start.length; a++)
      for (let b = a + 1; b < start.length; b++) pairs.push([a, b, far(a, b), 1]);
  // Loose joints still cannot fold completely
  else pairs.push([0, 2, far(0, 2), 0.35], [3, 5, far(3, 5), 0.02], [7, 9, 30, 0.05]);
  const { positions, step } = linkedPoints(
    start,
    { pairs },
    {
      gravity: 1500,
      drag: 0.9985,
      push(now, before, frame) {
        if (frame !== 48) return;
        // The hit: mostly to the chest and head
        [5.4, 4.2, 1.9].forEach((speed, i) => (before[i * 2] = now[i * 2]! - speed));
        before[3] = now[3]! + 1.5;
      },
      collide(now, before, i, frame) {
        if (frame < 48) return void ([now[i], now[i + 1]] = start[i / 2] as [number, number]);
        const radius = i === 0 ? 27 : 11;
        const ground = stairs(now[i]!) - radius;
        if (now[i + 1]! < ground) return;
        if (now[i + 1]! - ground > 26) {
          // Bumped into the side of a stair
          now[i] = before[i]!;
          return;
        }
        now[i + 1] = ground;
        before[i] = now[i]! - (now[i]! - before[i]!) * 0.72;
      },
    },
  );
  return record(positions, 4, step);
}
const limp = fall(false);
const board = fall(true);
export default defineWord({
  name: 'Ragdoll',
  summary: 'Goes limp and tumbles',
  meaning:
    'When a character is knocked out, physics takes over: joints go loose and the body falls, folds and slides over whatever is there, differently every time.',
  ask: 'Switch to a ragdoll when the character is knocked out: let physics move the loose joints, start from the current pose and speed, and add the force of the hit.',
  right: ['Arms and legs trail behind the body', 'It drapes over stairs and ledges'],
  wrong: ['Falling stiff like a board', 'Limbs spinning, stretching or jittering forever'],
  searches:
    'death limp body fall physics knocked out tumble stairs floppy collapse same death animation skyrim gta stiff',
  confusedWith: [
    'procedural-animation',
    'soft-body',
    'follow-through',
    'knockback',
    'hit-reaction',
    'active-ragdoll',
    'crumple',
  ],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#3c4a5c',
    loop: 4,
    still: 1.05,
    frames: [0.35, 0.62, 0.9, 1.25, 2.6],
    prepare: () => limp.prepare() && board.prepare(),
    draw({ c, limb }, time, on) {
      c.fillStyle = '#1c2430';
      for (let x = -300; x < 1100; x += 30) c.fillRect(x, stairs(x + 15), 31, 900);
      const p = (on ? limp : board).at(time);
      const at = (i: number): [number, number] => [p[i * 2]!, p[i * 2 + 1]!];
      const [near, back] = ['#ffc93c', '#c98a1c'];
      limb([at(1), at(3), at(4)], 17, back);
      limb([at(2), at(7), at(8)], 21, back);
      limb([at(1), at(2)], 44, near);
      limb([at(2), at(9), at(10)], 21, near);
      limb([at(1), at(5), at(6)], 17, '#f0b428');
      const [hx, hy] = at(0);
      const tilt = Math.atan2(p[2]! - hx, p[3]! - hy);
      c.save();
      c.translate(hx, hy);
      c.rotate(-tilt);
      c.fillStyle = near;
      c.beginPath();
      c.arc(0, 0, 29, 0, 7);
      c.fill();
      c.fillStyle = '#17130f';
      if (time < 0.4) {
        c.beginPath();
        c.ellipse(14, -3, 4.5, 7, 0, 0, 7);
        c.fill();
      } else {
        limb(
          [
            [8, -9],
            [20, 3],
          ],
          4,
          '#17130f',
        );
        limb(
          [
            [20, -9],
            [8, 3],
          ],
          4,
          '#17130f',
        );
      }
      c.restore();
      // What hits it
      const flying = time < 0.4 ? 190 - (0.4 - time) * 900 : 190 - (time - 0.4) * 160;
      c.fillStyle = '#e0452f';
      c.beginPath();
      c.arc(flying, 104 + Math.max(0, time - 0.4) ** 2 * 700, 30, 0, 7);
      c.fill();
    },
  },
});
