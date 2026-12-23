import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const thrown: Stance = { ...stances.flying, turn: 0.95 };
const tucked: Stance = {
  ...stances.crouch,
  hip: 74,
  lean: 0.8,
  feet: [
    [30, 22],
    [16, 30],
  ],
  hands: [
    [26, -70],
    [16, -76],
  ],
};
const skid: Stance = {
  ...stances.crouch,
  hip: 66,
  lean: 0.55,
  feet: [
    [60, 0],
    [-50, 0],
  ],
  hands: [
    [30, -92],
    [-60, 6],
  ],
};

export default defineWord({
  name: 'Air recovery',
  summary: 'Flips midair, lands on its feet',
  meaning:
    'Someone knocked into the air regains control before landing: a quick backflip, then feet down, skidding to a stop ready to fight. Fighting games call it a tech or an air tech.',
  ask: 'Add an air recovery: partway through being knocked away, let the target flip backward, land on its feet and skid to a stop in a low stance, ready to act at once.',
  right: ['A quick curled-up flip in midair', 'Feet land first, then a short skid'],
  wrong: [
    'Landing flat on the back (that is a knockdown)',
    'Spinning out of control all the way (that is a tumble)',
    'Stopping dead in midair',
  ],
  searches:
    'tech air tech ukemi recover backflip flip land on feet catch yourself midair anime skid landing ninja break fall cat',
  confusedWith: ['tumble', 'knockdown', 'get-up', 'dodge-roll'],
  order: 67,
  picture: {
    kind: 'motion',
    background: '#2a6fb0',
    loop: 3,
    still: 0.98,
    frames: [0.3, 0.64, 0.92, 1.1, 1.5],
    draw(pen, time, on) {
      const { c, floor, clamp, mix } = pen;
      const [ground, size, hit, lands, from] = [455, 0.92, 0.5, 1.22, 275];
      floor(ground);
      const fade = clamp((time - 2.5) / 0.4);
      const flight = clamp((time - hit) / (lands - hit));
      const high = (part: number) => 185 * 4 * part * (1 - part);
      const slide = on ? 62 * (1 - (1 - clamp((time - lands) / 0.45)) ** 2) : 0;
      const x = mix(from, 570, flight) + slide;
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      const flip = { ...tucked, turn: Math.PI };
      const pose = stanceAt(
        on
          ? [
              [hit, stances.guard],
              [hit + 0.1, thrown, 'fast'],
              [0.7, thrown],
              [0.88, flip],
              [lands - 0.06, { ...skid, hip: 90, turn: Math.PI * 2 }],
              [lands + 0.08, { ...skid, turn: Math.PI * 2 }],
              [2, { ...skid, turn: Math.PI * 2 }],
              [2.4, { ...stances.guard, turn: Math.PI * 2 }],
            ]
          : [
              [hit, stances.guard],
              [hit + 0.1, thrown, 'fast'],
              [lands - 0.1, thrown],
              [lands, stances.down, 'fast'],
            ],
        time,
      );
      if (on && time > 0.72) {
        const alpha = 0.3 * (1 - fade);
        drawFighter(pen, mix(from, 570, 0.24), ground - high(0.24), thrown, { ...purple, alpha });
        if (time > 1) drawFighter(pen, mix(from, 570, 0.55), ground - high(0.55), flip, { ...purple, alpha });
        if (time > lands) {
          // Skid marks and dust
          const puff = clamp((time - lands) / 0.6);
          c.fillStyle = `rgba(255, 255, 255, ${0.6 * (1 - puff)})`;
          for (let i = 0; i < 5; i++) {
            c.beginPath();
            c.arc(x - 50 - i * 22 * puff, ground - 10 - i * 7 * puff, 9 + 13 * puff, 0, 7);
            c.fill();
          }
          c.fillStyle = `rgba(0, 0, 0, ${0.4 * (1 - fade)})`;
          c.fillRect(515, ground + 4, x - 515 + 40, 8);
        }
      }
      drawFighter(pen, x, ground - high(flight), pose, {
        ...purple,
        hurt: time > hit && (!on || time < 0.78),
        alpha: 1 - fade,
      });
      if (fade) drawFighter(pen, from, ground, stances.guard, { ...purple, alpha: fade });
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.34, stances.windUp],
          [hit, stances.strike, 'fast'],
          [1.1, stances.strike],
          [1.6, stances.guard],
        ],
        time,
      );
      drawFighter(pen, 122, ground, attacker, { size, sword: 0 });
      const since = time - hit;
      if (since > 0 && since < 0.22) drawBurst(pen, 246, 310, 64 * (1 - since * 2));
    },
  },
});
