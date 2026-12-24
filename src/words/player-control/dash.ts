import { defineWord } from '../../dictionary/word';
import { drawFighter, scatter, stances, type Stance } from '../../pictures/fight';

const burst: Stance = {
  ...stances.run,
  hip: 86,
  lean: 0.95,
  feet: [
    [44, 26],
    [-92, 34],
  ],
  hands: [
    [-74, -6],
    [-62, 28],
  ],
};

function running(travelled: number): Stance {
  const step = travelled / 46;
  const foot = (turn: number): [number, number] => [Math.cos(turn) * 52, Math.max(0, -Math.sin(turn)) * 44];
  const swing = Math.cos(step);
  return {
    ...stances.run,
    lean: 0.22,
    feet: [foot(step), foot(step + Math.PI)],
    hands: [
      [18 - swing * 44, -48],
      [18 + swing * 44, -48],
    ],
  };
}

const blue: [string, string, string] = ['#7fe9ff', '#7fe9ff', '#7fe9ff'];

export default defineWord({
  name: 'Dash',
  summary: 'Sudden straight burst of speed',
  meaning:
    'One press shoots the character a short distance in a straight line, far faster than running, and then normal speed returns at once.',
  ask: 'Add a dash: one press moves the character in a straight line at 2 to 4 times run speed for about 0.15 seconds, with a short cooldown. Do not teleport or keep the speed.',
  right: [
    'A big distance in a blink',
    'Straight, low, stretched-out pose',
    'Back to normal speed immediately',
  ],
  wrong: [
    'Running a little faster for as long as you hold (that is a sprint)',
    'Vanishing and reappearing (that is a teleport)',
    'Tumbling to avoid a hit (that is a dodge roll)',
  ],
  searches:
    'zoom burst quick speed boost lunge blink rush air dash sprint fast move celeste hades dart forward afterimage',
  confusedWith: ['dodge-roll', 'motion-blur', 'trail', 'acceleration', 'air-control', 'quick-draw', 'blink'],
  order: 90,
  picture: {
    kind: 'motion',
    background: '#0c6780',
    loop: 3.2,
    still: 1.13,
    frames: [0.8, 0.99, 1.07, 1.15, 1.6],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      const [ground, starts, lasts, speed, far] = [410, 1, 0.17, 210, 390];
      const at = (t: number) => {
        const burstPart = on ? clamp((t - starts) / lasts) : 0;
        const plain = on ? Math.min(t, starts) + Math.max(0, t - starts - lasts) : t;
        return -70 + speed * plain + far * burstPart;
      };
      floor(ground);
      const x = at(time);
      // Where it is at equal moments: a wide gap is the burst
      c.fillStyle = `rgba(255, 255, 255, ${0.75 * clamp((3.2 - time) / 0.2)})`;
      for (let t = 0; t <= time + 0.001; t += 0.085) {
        c.beginPath();
        c.arc(at(t), 462, 8, 0, 7);
        c.fill();
      }
      const since = time - starts;
      const dashing = on && since > 0 && since < lasts;
      if (on && since > 0 && since < 0.75) {
        const gone = clamp((since - lasts) / 0.55);
        const from = at(starts);
        // The streak
        for (let i = 0; i < 6; i++) {
          const y = ground - 40 - i * 34;
          const left = from - 30 + 90 * scatter(i) + gone * 160;
          const right = Math.min(x, at(starts + lasts)) - 20 - 40 * scatter(i + 5);
          if (right <= left) continue;
          const smear = c.createLinearGradient(left, 0, right, 0);
          smear.addColorStop(0, '#ffffff00');
          smear.addColorStop(1, `rgba(255, 255, 255, ${0.75 * (1 - gone)})`);
          c.fillStyle = smear;
          c.fillRect(left, y, right - left, 11);
        }
        for (const part of [0, 0.3, 0.6]) {
          const behind = from + far * part;
          if (behind < x - 40)
            drawFighter(pen, behind, ground, burst, {
              sword: 0,
              colors: blue,
              alpha: (0.3 + 0.4 * part) * (1 - gone),
            });
        }
        // Dust left at the push-off
        for (let i = 0; i < 9; i++) {
          const age = clamp(since / 0.7);
          c.fillStyle = `rgba(230, 250, 255, ${0.9 * (1 - age)})`;
          c.beginPath();
          c.arc(
            from - 40 - 120 * scatter(i) * Math.sqrt(age),
            ground - 12 - 80 * scatter(i + 20) * age,
            14 + 22 * age,
            0,
            7,
          );
          c.fill();
        }
      }
      drawFighter(pen, x, ground, dashing ? burst : running(x), {
        sword: 0,
        alpha: clamp((3.2 - time) / 0.15),
      });
    },
  },
});
