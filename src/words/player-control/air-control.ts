import { defineWord } from '../../dictionary/word';

const [takeOff, speed, launch, gravity] = [0.35, 430, 700, 1300];
const [cliff, target] = [270, 420];
const steers = 0.55;
const [push, most] = [1900, 270];
const lands = (launch + Math.sqrt(launch ** 2 + 2 * gravity * (target - cliff))) / gravity;

export default defineWord({
  name: 'Air control',
  summary: 'You can steer in midair',
  meaning:
    'After leaving the ground, the player can still push the character left or right, so the path bends. Without it, the jump is locked in at take-off.',
  ask: 'Add air control: let the player steer sideways during a jump at about 60 to 80 percent of ground acceleration. Do not lock the arc at take-off, and do not allow instant reversals.',
  right: [
    'The path bends when you steer',
    'A jump that was too long can be saved',
    'Turning is a little slower than on the ground',
  ],
  wrong: [
    'The arc is fixed once the feet leave the ground',
    'Snapping sideways at full speed',
    'A new push upward (that is a double jump)',
  ],
  searches:
    'steer in air change direction jump locked committed stiff heavy air steering midair move left right drift overshoot platform',
  confusedWith: ['double-jump', 'apex-hang-time', 'dash', 'grapple-swing'],
  order: 35,
  picture: {
    kind: 'motion',
    background: '#256e3c',
    loop: 2.9,
    still: 1.2,
    frames: [0.3, 0.75, 1.05, 1.3, 1.62],
    draw({ c, block, arrow, clamp }, time, on) {
      const at = (t: number): [number, number] => {
        const s = t - takeOff;
        if (s <= 0) return [170 + s * speed * 0.85, cliff];
        const flying = on ? Math.min(s, lands) : s;
        let x = 170 + speed * flying;
        if (on && flying > steers) {
          const [held, turning] = [flying - steers, (speed + most) / push];
          const part = Math.min(held, turning);
          x = 170 + speed * (steers + part) - (push * part * part) / 2 - most * Math.max(0, held - turning);
        }
        return [x, cliff - launch * flying + (gravity * flying * flying) / 2];
      };
      c.fillStyle = '#0d2c17';
      c.fillRect(-900, cliff, 1110, 900);
      c.beginPath();
      c.roundRect(288, target, 156, 40, 10);
      c.fill();
      // Spikes where a missed jump ends
      c.fillStyle = '#ff6a4a';
      for (let x = 210; x < 1200; x += 40) {
        c.beginPath();
        c.moveTo(x, 520);
        c.lineTo(x + 20, 478);
        c.lineTo(x + 40, 520);
        c.fill();
      }
      c.strokeStyle = '#ffffffb8';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.setLineDash([2, 17]);
      c.beginPath();
      const ends = takeOff + (on ? lands : 1.3);
      for (let t = takeOff; t <= ends; t += 0.01) {
        const [x, y] = at(t);
        c.lineTo(x, y - 40);
      }
      c.stroke();
      c.setLineDash([]);
      const [x, y] = at(time);
      const steering = time > takeOff + steers && time < takeOff + lands;
      block(x, y, {
        size: 82,
        lean: on && steering ? 0.25 : 0,
        alpha: clamp(time / 0.1) * clamp((2.9 - time) / 0.2),
        eyes: true,
      });
      if (on && steering)
        arrow(
          [
            [x - 58, y - 42],
            [x - 104, y - 42],
          ],
          13,
        );
      // The direction being held
      for (const way of [-1, 1] as const) {
        const held = way === -1 ? steering : time < takeOff + steers;
        const middle = 100 + way * 44;
        c.fillStyle = held ? '#ff3b2e' : '#fff2';
        c.beginPath();
        c.roundRect(middle - 38, 400, 76, 62, 14);
        c.fill();
        c.save();
        c.globalAlpha = held ? 1 : 0.4;
        arrow(
          [
            [middle - way * 18, 431],
            [middle + way * 10, 431],
          ],
          8,
        );
        c.restore();
      }
    },
  },
});
