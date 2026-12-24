import { defineWord } from '../../dictionary/word';
import { blendStance, drawFighter, fighterPoints, stances, type Stance } from '../../pictures/fight';

const size = 0.74;
const [hookX, hookY, rope, ledge] = [375, 46, 225, 350];
const [jumps, catches, period, widest] = [0.3, 0.52, 1.06, 1.08];
const swinging: Stance = {
  ...stances.guard,
  hip: 112,
  lean: 0.05,
  feet: [
    [34, 22],
    [-6, 6],
  ],
  hands: [
    [4, 88],
    [8, 70],
  ],
};
const angleAt = (t: number) => -widest * Math.cos((Math.PI * (t - catches)) / period);
const releases = catches + period * 0.8;
const lasts = 0.5;
const standing = [682, ledge] as const;

/** Where the feet line goes so the hand is at the end of the rope. */
function hangingAt(t: number): { x: number; ground: number; pose: Stance; hand: [number, number] } {
  const angle = angleAt(t);
  const hand: [number, number] = [hookX + Math.sin(angle) * rope, hookY + Math.cos(angle) * rope];
  const pose = { ...swinging, turn: angle * 0.8 };
  const offset = fighterPoints(0, 0, pose, { size, sword: 0 }).hand;
  return { x: hand[0] - offset[0], ground: hand[1] - offset[1], pose, hand };
}

export default defineWord({
  name: 'Grapple swing',
  summary: 'Swings on a rope, lets go',
  meaning:
    'The character shoots a line at a hook, swings below it like a pendulum and flies off when you let go, keeping the speed of the swing.',
  ask: 'Add a grapple swing: attach a taut line to an anchor point, let gravity swing the character in an arc, and keep its full speed on release. Do not pull it straight to the anchor.',
  right: [
    'The line stays tight and the path is a curve',
    'Fastest at the lowest point',
    'Flies onward when released',
  ],
  wrong: [
    'Being reeled straight to the hook',
    'Dropping straight down on release, with all speed lost',
    'The same speed all the way, like a clock hand',
  ],
  searches:
    'grappling hook rope swing spider-man web tarzan vine pendulum bionic commando swing across gap hookshot launch',
  confusedWith: ['ledge-grab', 'double-jump', 'air-control', 'trail', 'hook-pull', 'zipline'],
  order: 110,
  picture: {
    kind: 'motion',
    background: '#0f6b58',
    loop: 3.2,
    still: 0.98,
    frames: [0.3, 0.66, 1, 1.34, 1.62],
    draw(pen, time, on) {
      const { c, ease, mix, clamp } = pen;
      const from = [90, ledge] as const;
      c.fillStyle = '#04291f';
      c.fillRect(-900, ledge, 1050, 900);
      c.fillRect(610, ledge, 1300, 900);
      c.fillRect(-900, -900, 2600, 924);
      c.strokeStyle = '#ffd76a';
      c.lineWidth = 9;
      c.beginPath();
      c.arc(hookX, hookY, 17, 0, 7);
      c.stroke();
      const first = hangingAt(catches);
      const last = hangingAt(releases);
      const flight = (t: number): [number, number] => {
        const part = clamp((t - releases) / lasts);
        return [
          mix(last.x, standing[0], part),
          mix(last.ground, standing[1], part) - 4 * 62 * part * (1 - part),
        ];
      };
      const fallen = (t: number): [number, number] => {
        const s = t - jumps;
        return [from[0] + 330 * s, ledge - 330 * s + 1000 * s * s];
      };
      const chest = 105;
      c.strokeStyle = '#ffffffb0';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.setLineDash([2, 17]);
      c.beginPath();
      if (on) {
        for (let t = catches; t <= releases; t += 0.01) c.lineTo(...hangingAt(t).hand);
        const [fx, fy] = [last.hand[0] - last.x, last.hand[1] - last.ground];
        for (let t = releases; t <= releases + lasts; t += 0.02) {
          const [x, y] = flight(t);
          const part = (t - releases) / lasts;
          c.lineTo(x + fx * (1 - part), y + mix(fy, -chest, part));
        }
      } else
        for (let t = jumps; t < 1.3; t += 0.01) {
          const [x, y] = fallen(t);
          c.lineTo(x, y - chest);
        }
      c.stroke();
      c.setLineDash([]);
      const line = (x: number, y: number) => {
        c.strokeStyle = '#fff3c9';
        c.lineWidth = 7;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(hookX, hookY + 17);
        c.stroke();
      };
      const fade = clamp(time / 0.12) * clamp((3.2 - time) / 0.2);
      const options = { size, sword: 0, alpha: fade };
      let [x, ground]: [number, number] = [from[0], from[1]];
      let pose: Stance = stances.guard;
      if (time > jumps && !on) {
        [x, ground] = fallen(time);
        pose = blendStance(stances.guard, stances.jump, ease((time - jumps) / 0.15));
      } else if (time > jumps && time < catches) {
        const part = (time - jumps) / (catches - jumps);
        [x, ground] = [
          mix(from[0], first.x, part),
          mix(from[1], first.ground, part) - 60 * part * (1 - part),
        ];
        pose = blendStance(stances.guard, first.pose, ease(part));
        const { hand } = fighterPoints(x, ground, pose, options);
        c.strokeStyle = '#fff3c9';
        c.lineWidth = 7;
        c.beginPath();
        c.moveTo(...hand);
        c.lineTo(mix(hand[0], hookX, part), mix(hand[1], hookY, part));
        c.stroke();
      } else if (time >= catches && time < releases) {
        for (const t of [catches, catches + 0.36, catches + 0.6])
          if (t < time - 0.12) {
            const ghost = hangingAt(t);
            drawFighter(pen, ghost.x, ghost.ground, ghost.pose, { ...options, alpha: 0.13 });
          }
        const now = hangingAt(time);
        ({ x, ground, pose } = now);
        line(...now.hand);
      } else if (time >= releases) {
        [x, ground] = flight(time);
        const part = clamp((time - releases) / lasts);
        pose = blendStance(last.pose, { ...stances.jump, hip: 112 }, ease(part * 2.5));
        const down = time - releases - lasts;
        if (down > -0.1) pose = blendStance(pose, stances.crouch, ease((down + 0.1) / 0.12));
        if (down > 0.1) pose = blendStance(stances.crouch, stances.guard, ease((down - 0.1) / 0.3));
      }
      drawFighter(pen, x, ground, pose, options);
    },
  },
});
