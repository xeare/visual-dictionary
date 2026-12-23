import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

export default defineWord({
  name: 'Attack lunge',
  summary: 'Drives forward into the blow',
  meaning:
    'The attacker steps or springs forward as part of the attack, so the whole body goes into it and it reaches further. It is the same distance every time.',
  ask: 'Add an attack lunge: move the attacker forward about one body width, fast, during the strike itself, with a long front step. Do not swing from planted feet.',
  right: ['The front foot leaps forward with the blow', 'The step and the strike happen together'],
  wrong: [
    'Swinging from planted feet, so it looks weak and falls short',
    'Walking up first and swinging afterward',
    'Sliding exactly to the enemy at any distance (that is target magnetism)',
  ],
  searches:
    'step in forward thrust stab dash reach too short standing still planted feet weak attacks no weight momentum body behind punch fencing',
  confusedWith: [
    'target-magnetism',
    'anticipation',
    'dive-kick',
    'leg-sweep',
    'plunging-attack',
    'quick-draw',
  ],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#1e7050',
    loop: 2.6,
    still: 0.92,
    frames: [0.1, 0.6, 0.76, 0.95, 1.9],
    draw(pen, time, on) {
      const { c, floor, arrow, ease, clamp } = pen;
      const ground = 450;
      const [starts, lands] = [0.68, 0.8];
      floor(ground);
      const ready: Stance = {
        ...stances.guard,
        hip: 98,
        lean: -0.12,
        hands: [
          [-34, -30],
          [44, -14],
        ],
        sword: 0.06,
      };
      const thrust: Stance = {
        ...stances.guard,
        hands: [
          [88, -4],
          [-50, -10],
        ],
        sword: 0,
      };
      const lunge: Stance = {
        ...thrust,
        hip: 70,
        lean: 0.42,
        feet: [
          [92, 0],
          [-100, 0],
        ],
        hands: [
          [88, 8],
          [-72, 26],
        ],
      };
      const [hold, home] = [1.6, 2.2];
      const reached = on ? lunge : thrust;
      const pose = stanceAt(
        [
          [0.05, stances.guard],
          [0.5, ready],
          [starts, ready],
          [lands, reached, 'fast'],
          [hold, reached],
          [home, stances.guard],
        ],
        time,
      );
      const start = 160;
      const go = clamp((time - starts) / (lands - starts)) ** 2;
      const x = start + (on ? 175 * go * (1 - ease((time - hold) / 0.55)) : 0);
      const hit = on && time >= lands;
      const shove = hit
        ? 34 * (1 - (1 - clamp((time - lands) / 0.3)) ** 3) * (1 - ease((time - 1.6) / 0.6))
        : 0;
      const target = stanceAt(
        [
          [lands, stances.guard],
          [lands + 0.05, on ? stances.hurt : stances.guard, 'fast'],
          [1.5, on ? stances.hurt : stances.guard],
          [2.1, stances.guard],
        ],
        time,
      );
      if (on && go > 0 && time < 2.1) {
        // Where it started, the push off the ground, and how far it went
        drawFighter(pen, start, ground, ready, { size: 1.05, alpha: 0.25 });
        arrow(
          [
            [start - 10, 486],
            [start + 190, 486],
          ],
          11,
        );
        const puff = clamp((time - starts) / 0.6);
        c.fillStyle = `rgba(255, 255, 255, ${0.6 * (1 - puff)})`;
        for (let i = 0; i < 4; i++) {
          c.beginPath();
          c.arc(start - 40 - i * 24 * puff, ground - 12 - i * 9 * puff, 9 + 15 * puff, 0, 7);
          c.fill();
        }
      }
      drawFighter(pen, 625 + shove, ground, target, {
        facing: -1,
        size: 1.05,
        sword: 80,
        colors: fighterColors.purple,
        hurt: hit && time < 1.7,
      });
      drawFighter(pen, x, ground, pose, { size: 1.05, sword: 140 });
      if (hit && time < lands + 0.24) drawBurst(pen, 604, 292, 96 * (1 - (time - lands) * 1.6));
    },
  },
});
