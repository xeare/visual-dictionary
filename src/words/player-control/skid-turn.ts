import { defineWord } from '../../dictionary/word';
import { blendStance, drawFighter, scatter, stances, type Stance } from '../../pictures/fight';

const skid: Stance = {
  ...stances.guard,
  hip: 84,
  lean: -0.62,
  feet: [
    [86, 0],
    [44, 0],
  ],
  hands: [
    [62, 30],
    [-66, 18],
  ],
};

function running(travelled: number): Stance {
  const step = travelled / 50;
  const foot = (turn: number): [number, number] => [Math.cos(turn) * 60, Math.max(0, -Math.sin(turn)) * 50];
  const swing = Math.cos(step);
  return {
    ...stances.run,
    lean: 0.36,
    feet: [foot(step), foot(step + Math.PI)],
    hands: [
      [18 - swing * 48, -46],
      [18 + swing * 48, -46],
    ],
  };
}

export default defineWord({
  name: 'Skid turn',
  summary: 'Brakes and slides before turning back',
  meaning:
    'When you suddenly reverse, a running character leans back, digs in its heels and slides on for a moment before running the other way. It gives the body weight.',
  ask: 'Add a skid turn: when the player reverses at full speed, brake hard for about 0.2 seconds, leaning back with dust at the feet, then turn. Do not flip direction instantly.',
  right: [
    'Slides past the point where you reversed',
    'Leans back with heels forward',
    'Dust and marks on the ground',
  ],
  wrong: [
    'The body mirrors in one frame at full speed',
    'So long that the controls feel like ice',
    'Feet slipping during a normal walk (that is foot sliding)',
  ],
  searches:
    'turn around reverse direction change brake sliding slide stop drift dust heels mario sonic flips instantly weightless momentum turnaround pivot',
  confusedWith: ['foot-sliding', 'acceleration', 'slippery-ice', 'ground-slide', 'tank-controls'],
  order: 15,
  picture: {
    kind: 'motion',
    background: '#b4501e',
    loop: 3.2,
    still: 1.3,
    frames: [0.55, 1.02, 1.3, 1.58, 1.78],
    draw(pen, time, on) {
      const { c, floor, arrow, mix, clamp, ease } = pen;
      const [ground, reversed, slide, speed, from] = [400, 0.95, 0.6, 450, 390];
      const turned = reversed + (on ? slide : 0);
      const far = from + (on ? speed * slide * 0.5 : 0);
      const at = (t: number) => {
        if (t < reversed) return from - speed * (reversed - t);
        if (t < turned) {
          const s = t - reversed;
          return from + speed * (s - (s * s) / (2 * slide));
        }
        return far - speed * (t - turned) * (on ? clamp(0.35 + (t - turned) * 1.8) : 1);
      };
      floor(ground);
      const x = at(time);
      // The place where the player reversed
      c.fillStyle = '#ffffff88';
      for (let y = 120; y < ground; y += 34) c.fillRect(from - 3, y, 6, 18);
      const sliding = on && time > reversed && time < turned;
      if (on && time > reversed) {
        const front = Math.max(at(Math.min(time, turned)), from) + 76;
        c.save();
        c.globalAlpha = 1 - clamp((time - turned - 0.5) / 0.5);
        c.fillStyle = '#2a0f04';
        c.fillRect(from + 40, ground + 3, front - from - 40, 11);
        c.fillRect(from + 10, ground + 20, front - from - 40, 8);
        c.restore();
      }
      const facing = time < turned ? 1 : -1;
      const pose =
        time < reversed || time > turned
          ? running(x)
          : blendStance(running(from), skid, ease((time - reversed) / 0.12));
      const settle = on && time > turned ? ease((time - turned) / 0.2) : 1;
      drawFighter(pen, x, ground, settle < 1 ? blendStance(stances.crouch, pose, settle) : pose, {
        facing,
        sword: 0,
        size: 0.95,
        alpha: clamp(time / 0.15),
      });
      // Dust thrown forward by the heels
      if (on)
        for (let i = 0; i < 22; i++) {
          const born = reversed + 0.04 + (i / 22) * (slide - 0.1);
          const age = (time - born) / 0.6;
          if (age <= 0 || age >= 1) continue;
          c.fillStyle = `rgba(255, 232, 200, ${0.95 * (1 - age)})`;
          c.beginPath();
          c.arc(
            at(born) + 88 + age * (30 + 90 * scatter(i)),
            ground - 8 - age * 110 * scatter(i + 40),
            mix(10, 34, age) * (0.7 + 0.5 * scatter(i + 9)),
            0,
            7,
          );
          c.fill();
        }
      // The direction being held
      for (const way of [-1, 1] as const) {
        const held = way === (time < reversed ? 1 : -1);
        c.fillStyle = held ? '#ff3b2e' : '#0005';
        const middle = 380 + way * 50;
        c.beginPath();
        c.roundRect(middle - 42, 440, 84, 62, 14);
        c.fill();
        c.save();
        c.globalAlpha = held ? 1 : 0.4;
        arrow(
          [
            [middle - way * 20, 471],
            [middle + way * 10, 471],
          ],
          8,
        );
        c.restore();
      }
      if (sliding)
        arrow(
          [
            [x - 150, ground - 120],
            [x - 86, ground - 120],
          ],
          12,
        );
    },
  },
});
