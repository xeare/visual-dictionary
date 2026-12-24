import { defineWord } from '../../dictionary/word';

const steps = 15;
/** How far each picture is ahead of or behind where it should be, in even steps. */
const slips = [0, 0.7, -0.8, 1.1, 1.25, -0.9, -1.1, 0.8, 1.3, -0.7, 0.2, 1.2, -1.2, 0.6, 0];
const moving = 1.7;

export default defineWord({
  name: 'Jitter',
  summary: 'Moves in uneven little hops',
  meaning:
    'Something that should glide advances in uneven hops, sometimes even slipping backward, although its speed is constant. It looks broken, not stylish.',
  ask: 'Fix the jitter: draw a blend of the last two physics positions so every displayed frame advances evenly, and move camera and object in the same update. The "with" picture shows the problem.',
  right: ['After the fix, every frame moves it by the same distance', 'Edges stay clear while it moves'],
  wrong: [
    'Hops of different sizes at a constant speed',
    'Shaking on purpose at a hit (that is screen shake)',
    'Steady held poses (that is on twos)',
  ],
  searches:
    'stutter judder choppy not smooth hitching laggy shaky trembling micro-stutter frame pacing vibrates shakes while moving uneven physics tick interpolation',
  confusedWith: [
    'on-twos',
    'screen-shake',
    'wander',
    'electrocution',
    'physics-jitter',
    'pixel-shimmer',
    'rubber-banding',
    'screen-tearing',
  ],
  order: 95,
  picture: {
    kind: 'motion',
    background: '#6f7a1c',
    loop: 2.4,
    still: 1.2,
    frames: [0.65, 0.78, 0.9, 1.02, 1.2],
    draw({ c, clamp }, time, on) {
      const road = 336;
      c.fillStyle = '#0005';
      c.fillRect(-900, road, 3000, 900);
      const spacing = 39;
      const place = (step: number) => 107 + (step + (on ? slips[step]! * 1.1 : 0)) * spacing;
      const progress = clamp((time - 0.1) / moving) * (steps - 1);
      const step = Math.floor(progress);
      const x = on ? place(step) : 107 + progress * spacing;
      const fade = clamp(time / 0.12) * clamp((2.4 - time) / 0.25);
      const car = (at: number, alpha: number) => {
        c.save();
        c.globalAlpha = alpha * fade;
        c.translate(at, road);
        c.scale(1.12, 1.12);
        c.fillStyle = '#ffc93c';
        c.beginPath();
        c.moveTo(-92, -22);
        c.lineTo(-88, -66);
        c.lineTo(-52, -72);
        c.lineTo(-30, -118);
        c.lineTo(34, -118);
        c.lineTo(56, -70);
        c.lineTo(92, -58);
        c.lineTo(94, -22);
        c.fill();
        if (alpha === 1) {
          c.fillStyle = '#24465c';
          c.beginPath();
          c.moveTo(-36, -72);
          c.lineTo(-20, -106);
          c.lineTo(26, -106);
          c.lineTo(42, -72);
          c.fill();
        }
        if (alpha === 1) c.fillStyle = '#17130f';
        for (const wheel of [-52, 54]) {
          c.beginPath();
          c.arc(wheel, -20, 22, 0, 7);
          c.fill();
        }
        c.restore();
      };
      // Faint: where it was, every other moment
      for (let i = 0; i < step; i += 2) car(place(i), 0.2);
      car(x, 1);
      // One line for each moment so far: evenly spaced, or not
      for (let i = 0; i < steps; i++) {
        c.fillStyle =
          i <= step ? `rgba(255, 255, 255, ${0.27 + 0.73 * clamp((2.4 - time) / 0.25)})` : '#fff4';
        c.beginPath();
        c.roundRect(place(i) - 6, road + 40, 12, 110, 6);
        c.fill();
      }
    },
  },
});
