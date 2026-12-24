import { defineWord } from '../../dictionary/word';
import { drawFigure, walkingFeet } from '../../pictures/figure';

export default defineWord({
  name: 'Foot sliding',
  summary: 'Feet skate while walking',
  meaning:
    'The body moves at a different speed than the steps suggest, so planted feet slip along the ground as if on ice.',
  ask: 'Fix the foot sliding: match movement speed to the walk animation, or drive movement from the animation (root motion), so planted feet stay still. The "with" picture shows the problem.',
  right: ['After the fix, a planted foot stays exactly where it landed', 'Steps get longer at higher speed'],
  wrong: [
    'Feet gliding backward or forward while touching the ground',
    'Legs moving much too fast for the speed',
  ],
  searches:
    'skating ice skating moonwalk feet slip slide walking running in place root motion treadmill speed mismatch',
  confusedWith: ['foot-placement', 'animation-blending', 'skid-turn', 'turn-in-place', 'slippery-ice'],
  order: 20,
  picture: {
    kind: 'motion',
    background: '#43528a',
    loop: 3.2,
    still: 1.3,
    frames: [0.5, 0.9, 1.3, 1.7, 2.1],
    draw(pen, time, on) {
      const { c, floor } = pen;
      const ground = 430;
      const x = 60 + time * 190;
      floor(ground);
      for (let i = -4; i < 20; i++) {
        c.fillStyle = '#fff3';
        c.fillRect(i * 76, ground, 5, 22);
      }
      // Sliding: legs step for a much slower walk than the body's speed
      const pace = on ? 0.42 : 1;
      const stepped = walkingFeet(x * pace, 88);
      const carried = x - x * pace;
      const feet = stepped.map(
        ({ x: at, lift }) => [at + carried, ground - 10 - lift * 40] as [number, number],
      ) as [[number, number], [number, number]];
      stepped.forEach(({ planted }, i) => {
        const [at] = feet[i]!;
        if (!planted) return;
        if (on) {
          const slid = 105;
          const smear = c.createLinearGradient(at - slid, 0, at + 20, 0);
          smear.addColorStop(0, '#ff5a4a00');
          smear.addColorStop(1, '#ff5a4a');
          c.fillStyle = smear;
          c.fillRect(at - slid, ground + 2, slid + 24, 15);
        } else {
          c.fillStyle = '#fff';
          c.fillRect(at - 13, ground + 2, 44, 15);
        }
      });
      const swing = Math.sin(((x * pace) / 176) * Math.PI * 2);
      const hip: [number, number] = [x + 8, ground - 118 + Math.abs(swing) * 5];
      drawFigure(pen, {
        hip,
        feet,
        lean: 0.07,
        hands: [
          [hip[0] - swing * 44 + 10, hip[1] - 6],
          [hip[0] + swing * 44 + 10, hip[1] - 6],
        ],
      });
    },
  },
});
