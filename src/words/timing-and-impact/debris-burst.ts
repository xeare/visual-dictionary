import { drawFighter, fighterPoints, scatter, stanceAt, stances } from '../../pictures/fight';
import type { Stance } from '../../pictures/fight';
import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Debris burst',
  summary: 'Rock chunks jump off the ground',
  meaning:
    'A heavy blow throws loose chunks of rock out of the ground. They tumble up, fall back and bounce, while the ground itself stays whole.',
  ask: 'Add a debris burst: throw 8 to 15 rock chunks of mixed sizes up from the impact, let them spin, fall and bounce; do not break the ground itself.',
  right: [
    'Chunks of clearly different sizes',
    'They spin, fall and bounce',
    'Same color as the ground they came from',
  ],
  wrong: [
    'The ground itself breaking apart (that is a fracture)',
    'Tiny dots that float and fade (those are particles)',
    'Chunks that hang in the air',
  ],
  searches:
    'rocks flying chunks rubble stones gravel ground slam hammer smash impact debris kick up earth shatter pieces heavy',
  confusedWith: ['fracture', 'particles', 'dust-puff', 'loot-fountain'],
  order: 75,
  picture: {
    kind: 'motion',
    background: '#6f52a3',
    loop: 3,
    still: 0.95,
    frames: [0.4, 0.66, 0.8, 1.05, 1.9],
    draw(pen, time, on) {
      const { c, clamp, ease } = pen;
      const [ground, hit, size, sword] = [430, 0.6, 1.1, 150];
      c.fillStyle = '#d3a06a';
      c.fillRect(-900, ground, 3000, 900);
      c.fillStyle = '#b98652';
      c.fillRect(-900, ground, 3000, 12);
      const overhead: Stance = {
        ...stances.windUp,
        lean: -0.2,
        hands: [
          [-14, 74],
          [-26, 66],
        ],
        sword: 2.1,
      };
      const slam: Stance = {
        ...stances.strike,
        hip: 88,
        lean: 0.62,
        hands: [
          [66, -46],
          [48, -40],
        ],
        sword: -0.42,
      };
      const options = { size, sword, swordColor: '#7a4a22' };
      const stance = stanceAt(
        [
          [0, stances.guard],
          [0.42, overhead],
          [hit, slam, 'fast'],
          [1.7, slam],
          [2.4, stances.guard],
        ],
        time,
      );
      const [x] = fighterPoints(200, ground, slam, options).tip;
      const since = time - hit;
      if (on && since > 0)
        for (let i = 0; i < 14; i++) {
          const half = 16 + 25 * scatter(i + 7) ** 1.5;
          // Thrown out like a fan, so the chunks part from one another at once
          const angle = 0.6 + (i / 13) * 1.95;
          const speed = 720 + 440 * scatter(i + 20);
          const [side, up] = [Math.cos(angle) * speed * 0.55, Math.sin(angle) * speed];
          const pull = 1900;
          const lands = (2 * up) / pull;
          const again = lands * 0.36;
          const [first, second] = [Math.min(since, lands), clamp((since - lands) / again)];
          const travelled = side * (first + again * 0.6 * second);
          const lift = first * up - (pull / 2) * first ** 2 + 4 * 26 * second * (1 - second);
          const shrink = 1 - ease((time - 2.4) / 0.4);
          const turn = i + (side > 0 ? 1 : -1) * 7 * (first + again * second);
          c.save();
          c.translate(x + side * 0.1 + travelled, ground - Math.max(0, lift) - half * 0.6);
          c.rotate(turn);
          c.scale(shrink, shrink);
          // An uneven stone: dark all over, with one lit face
          const corner = (k: number, reach: number): [number, number] => {
            const out = half * reach * (0.85 + 0.3 * scatter(i * 7 + k));
            return [Math.cos(k * 1.257) * out, Math.sin(k * 1.257) * out];
          };
          c.fillStyle = '#9c6434';
          c.beginPath();
          for (let k = 0; k < 5; k++) c.lineTo(...corner(k, 1.1));
          c.fill();
          c.fillStyle = '#d29a5f';
          c.beginPath();
          for (const k of [2, 3, 4]) c.lineTo(...corner(k, 0.92));
          c.lineTo(half * 0.25, half * 0.25);
          c.fill();
          c.restore();
        }
      drawFighter(pen, 200, ground, stance, options);
      // Head of the hammer
      const { hand, tip } = fighterPoints(200, ground, stance, options);
      c.save();
      c.translate(...tip);
      c.rotate(Math.atan2(tip[1] - hand[1], tip[0] - hand[0]));
      c.fillStyle = '#2b2440';
      c.beginPath();
      c.roundRect(-34, -58, 68, 116, 10);
      c.fill();
      c.fillStyle = '#4a4066';
      c.fillRect(-34, -58, 68, 18);
      c.fillRect(-34, 40, 68, 18);
      c.restore();
    },
  },
});
