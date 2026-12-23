import { defineWord } from '../../dictionary/word';
import { drawFighter, stanceAt, stances, type Stance } from '../../pictures/fight';
import { walkingFeet } from '../../pictures/figure';

type Point = [number, number];
const loop = 2.4;
const stride = 112;
const size = 1.5;
const [x, ground] = [330, 470];
const carrying: Stance = {
  ...stances.guard,
  lean: 0.16,
  hands: [
    [44, -46],
    [-46, -36],
  ],
  sword: 1.1,
};
const swing = (stance: Stance, lean: number): Stance => ({ ...stance, lean });

export default defineWord({
  name: 'Upper-lower body split',
  summary: 'Arms attack while legs keep running',
  meaning:
    'The top and bottom half of the body play different animations at once, so a character can swing, reload or throw without its legs stopping.',
  ask: 'Split the body at the waist: play attacks and reloads on the upper body only, while the legs keep their walk or run, blended softly across the spine. Never freeze the legs.',
  right: ['Legs never miss a step during the attack', 'The spine blends the two halves'],
  wrong: [
    'Legs freezing so the body slides along during the swing',
    'A visible break at the waist, as if two halves were glued together',
  ],
  searches:
    'attack while moving running and shooting reload while running legs freeze stops to attack layered animation body mask partial separate halves',
  confusedWith: ['aim-offset', 'animation-blending', 'foot-sliding'],
  order: 36,
  picture: {
    kind: 'motion',
    background: '#4b3d6e',
    loop,
    still: 1.08,
    frames: [0.2, 0.74, 1, 1.12, 1.36],
    draw(pen, time, on) {
      const { c, floor, ease } = pen;
      floor(ground);
      const travelled = (time / loop) * stride * 6;
      c.fillStyle = '#fff4';
      for (let i = -8; i < 14; i++) c.fillRect(x + (i * 56 - (travelled % 56)) * size, ground, 8, 22);
      const upper = stanceAt(
        [
          [0.45, carrying],
          [0.8, swing(stances.windUp, -0.12)],
          [1.02, swing(stances.strike, 0.34), 'fast'],
          [1.3, swing(stances.followThrough, 0.4)],
          [1.8, carrying],
        ],
        time,
      );
      const stuck = on ? 0 : ease((time - 0.42) / 0.12) - ease((time - 1.72) / 0.14);
      const still: [Point, Point] = [
        [34, 0],
        [-38, 0],
      ];
      const feet = walkingFeet(travelled, stride).map(({ x: foot, lift }, i) => [
        pen.mix(foot - travelled, still[i]![0], stuck),
        pen.mix(lift * 48, 0, stuck),
      ]) as [Point, Point];
      if (stuck > 0.5)
        for (const [foot] of feet) {
          const at = x + foot * size;
          const smear = c.createLinearGradient(at - 110, 0, at + 40, 0);
          smear.addColorStop(0, '#ff5a4a00');
          smear.addColorStop(1, '#ff5a4a');
          c.fillStyle = smear;
          c.fillRect(at - 110, ground + 2, 156, 16);
        }
      const bounce = Math.cos((travelled / stride) * Math.PI * 2) * 5 * (1 - stuck);
      const stance = { ...upper, hip: 100 - bounce, feet };
      const waist = ground - (stance.hip + 6) * size;
      // The two halves in their own colors
      for (const [top, tall, colors] of [
        [waist, 600, ['#58d0ff', '#2a86bd', '#58d0ff']],
        [waist - 700, 700, ['#ffc93c', '#c98a1c', '#f0b428']],
      ] as const) {
        c.save();
        c.beginPath();
        c.rect(-200, top, 1200, tall);
        c.clip();
        drawFighter(pen, x, ground, stance, { size, colors: [...colors], sword: 125 });
        c.restore();
      }
      c.strokeStyle = '#fff';
      c.lineWidth = 6;
      c.setLineDash([14, 12]);
      c.beginPath();
      c.moveTo(x - 130, waist);
      c.lineTo(x + 130, waist);
      c.stroke();
      c.setLineDash([]);
    },
  },
});
