import { defineWord } from '../../dictionary/word';
import { drawFighter, fighterPoints, stanceAt, type Stance } from '../../pictures/fight';

const waiting: Stance = {
  hip: 122,
  lean: 0.06,
  feet: [
    [22, 0],
    [-26, 0],
  ],
  hands: [
    [16, -82],
    [-14, -82],
  ],
  sword: 0,
  turn: 0,
};
const reaching: Stance = {
  ...waiting,
  hip: 118,
  lean: 0.14,
  hands: [
    [62, 6],
    [54, -16],
  ],
};
const stretching: Stance = {
  ...waiting,
  hip: 122,
  lean: -0.36,
  hands: [
    [60, 66],
    [38, 82],
  ],
};

export default defineWord({
  name: 'Idle break',
  summary: 'A fidget after waiting too long',
  meaning:
    'When the player does nothing for a while, the waiting character does one small thing: stretches, yawns, taps a foot, checks its gear. Then it goes back to standing.',
  ask: 'Add idle breaks: after a random 30 to 60 seconds without input, play one short fidget such as a stretch, then return to the idle loop. Any input cuts it off instantly.',
  right: ['Happens once in a while, not in a loop', 'Shows who the character is'],
  wrong: [
    'The same fidget every few seconds',
    'Having to wait for it to finish before you can move',
    'Only the chest moving (that is idle breathing)',
  ],
  searches:
    'fidget bored stretch yawn tapping foot impatient waiting afk sonic taps foot mario falls asleep standing around idle variation',
  confusedWith: ['idle-breathing', 'secondary-action'],
  order: 4,
  picture: {
    kind: 'motion',
    background: '#5b3a8c',
    loop: 4,
    still: 2.2,
    frames: [0.3, 1.2, 1.62, 2.2, 3.5],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      floor(480);
      // Touching the controls again empties the clock
      const full = Math.min(clamp((time - 0.05) / 1.3), pen.ease((4 - time) / 0.35));
      const stance = on
        ? stanceAt(
            [
              [1.35, waiting],
              [1.65, reaching],
              [2.05, stretching],
              [2.6, { ...stretching, lean: -0.42, hip: 123 }],
              [3.15, waiting],
            ],
            time,
          )
        : waiting;
      const breath = Math.sin(time * Math.PI) * 1.5;
      const pose = { ...stance, hip: stance.hip + breath };
      const yawning = on && time > 1.75 && time < 2.85;
      const options = { size: 1.52, sword: 0, hurt: yawning };
      drawFighter(pen, 290, 480, pose, options);
      if (yawning) {
        const [x, y] = fighterPoints(290, 480, pose, options).head;
        c.fillStyle = '#17130f';
        c.beginPath();
        c.ellipse(x + 34, y + 24, 11, 15, -0.3, 0, 7);
        c.fill();
      }
      // A clock for how long nobody has touched the controls
      const [cx, cy, radius] = [604, 170, 74];
      c.fillStyle = '#0005';
      c.beginPath();
      c.arc(cx, cy, radius + 14, 0, 7);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.moveTo(cx, cy);
      c.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + full * Math.PI * 2);
      c.fill();
      // Its hand keeps going round
      const hand = -Math.PI / 2 + (Math.max(0, time - 0.05) / 1.3167) * Math.PI * 2;
      pen.limb(
        [
          [cx, cy],
          [cx + Math.cos(hand) * (radius - 12), cy + Math.sin(hand) * (radius - 12)],
        ],
        11,
        '#2a1845',
      );
    },
  },
});
