import { defineWord } from '../../dictionary/word';
import { drawFigure } from '../../pictures/figure';

type Point = [number, number];
const scale = 1.34;
const [x, ground] = [230, 504];
const head: Point = [x + 4 * scale, ground - 240 * scale];

export default defineWord({
  name: 'Head tracking',
  summary: 'The head follows something interesting',
  meaning:
    'A character turns its head toward whatever matters nearby, such as an enemy, an item or a friend, while the rest of the body carries on as before.',
  ask: 'Add head tracking: smoothly turn the head and eyes toward the nearest point of interest, at most about 70 degrees from straight ahead, then ease back. Never snap or twist further.',
  right: ['Only the head and neck turn', 'It eases back when the target goes too far round'],
  wrong: [
    'Staring straight ahead past everything',
    'Twisting right round like an owl',
    'The head snapping when the target changes',
  ],
  searches:
    'look at eyes follow head look ik npc stares through me aware notices watching turns head zelda interest alive gaze',
  confusedWith: ['aim-offset', 'turn-in-place', 'procedural-animation'],
  order: 32,
  picture: {
    kind: 'motion',
    background: '#28306e',
    loop: 4,
    still: 1.3,
    frames: [0, 0.6, 0.95, 1.3, 1.9],
    draw(pen, time, on) {
      const { c, floor } = pen;
      floor(ground);
      const targetAt = (t: number): Point => {
        const sweep = 0.5 - 0.5 * Math.cos((t / 4) * Math.PI * 2);
        const angle = -0.72 + sweep * 1.75;
        const reach = 410 - 285 * sweep;
        return [
          head[0] + Math.cos(angle) * reach,
          head[1] - Math.sin(angle) * reach + Math.sin(t * Math.PI * 5) * 7,
        ];
      };
      const target = targetAt(time);
      // Where the butterfly flies
      c.fillStyle = '#ffffff66';
      for (let i = 0; i <= 14; i++) {
        c.beginPath();
        c.arc(...targetAt((i / 14) * 2), 5, 0, 7);
        c.fill();
      }
      // The head is a moment late, like a real one
      const [ax, ay] = targetAt(Math.max(0, time - 0.06));
      const angle = on ? Math.atan2(ay - head[1], ax - head[0]) : 0;
      const reach = on ? Math.hypot(target[0] - head[0], target[1] - head[1]) - 48 : 700;
      c.save();
      c.strokeStyle = '#ffe9a0';
      c.lineWidth = 9;
      c.setLineDash([20, 15]);
      c.beginPath();
      c.moveTo(head[0] + Math.cos(angle) * 78, head[1] + Math.sin(angle) * 78);
      c.lineTo(head[0] + Math.cos(angle) * reach, head[1] + Math.sin(angle) * reach);
      c.stroke();
      c.restore();
      c.save();
      c.translate(x, ground);
      c.scale(scale, scale);
      drawFigure(pen, {
        hip: [0, -122],
        lean: 0,
        feet: [
          [22, -10],
          [-26, -10],
        ],
        hands: [
          [18, -110],
          [-16, -110],
        ],
        held: () => {
          // The same head, but able to turn: a cap makes its direction plain
          c.save();
          c.translate(4, -240);
          c.rotate(angle);
          c.fillStyle = '#ffc93c';
          c.beginPath();
          c.arc(0, 0, 34.5, 0, 7);
          c.arc(34, 7, 8, 0, 7);
          c.fill();
          c.fillStyle = '#17130f';
          c.beginPath();
          c.ellipse(20, -1, 5.5, 9, 0, 0, 7);
          c.fill();
          c.fillStyle = '#ff5a4a';
          c.beginPath();
          c.arc(0, -9, 36, Math.PI, 0);
          c.roundRect(-36, -18, 96, 10, 5);
          c.fill();
          c.restore();
        },
      });
      c.restore();
      // Butterfly
      const flap = 0.35 + 0.65 * Math.abs(Math.cos(time * 11));
      c.save();
      c.translate(...target);
      c.rotate(0.3);
      c.fillStyle = '#ff8ad0';
      for (const side of [-1, 1]) {
        c.beginPath();
        c.ellipse(side * 21 * flap, -12, 23 * flap, 25, side * 0.4, 0, 7);
        c.ellipse(side * 16 * flap, 17, 16 * flap, 18, -side * 0.4, 0, 7);
        c.fill();
      }
      c.fillStyle = '#fff';
      c.beginPath();
      c.roundRect(-5, -24, 10, 50, 5);
      c.fill();
      c.restore();
    },
  },
});
