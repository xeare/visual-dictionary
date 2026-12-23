import { drawFighter, fighterColors, fighterPoints, scatter, stanceAt, stances } from '../../pictures/fight';
import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Hit spark',
  summary: 'Spiky burst where it lands',
  meaning:
    'A small spiky burst pops up for an instant exactly where a blow touches. It shows that the hit landed, and where.',
  ask: 'Add a hit spark: a spiky burst drawn at the exact contact point, gone within about 0.2 seconds; do not center it on the body or recolor the character.',
  right: [
    'Sits exactly where the blow touches',
    'Big at once, then shrinks away',
    'Bigger for stronger hits',
  ],
  wrong: [
    'The fist seems to touch nothing',
    'A burst in the middle of the body, away from the blow',
    'The whole character turning white (that is a hit flash)',
  ],
  searches:
    'impact effect hit effect hit mark star burst pow bang comic spark punch contact point clash weapon passes through no feedback fighting game',
  confusedWith: ['hit-flash', 'particles', 'impact-frame', 'hit-stop'],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#17405f',
    loop: 2.2,
    still: 0.68,
    frames: [0.35, 0.62, 0.68, 0.8, 1.3],
    draw(pen, time, on) {
      const { c, floor, clamp, ease } = pen;
      const [ground, hit, size] = [476, 0.58, 1.35];
      floor(ground);
      const { guard, windUp, strike } = stances;
      const hurt = { ...stances.hurt, lean: -0.24 };
      const punch = { ...strike, hands: [[86, 6], strike.hands[1]] as typeof strike.hands };
      const puncher = { size, sword: 0 };
      const stance = stanceAt(
        [
          [0, guard],
          [0.42, windUp],
          [hit, punch, 'fast'],
          [1.05, punch],
          [1.6, guard],
        ],
        time,
      );
      const [x, y] = fighterPoints(200, ground, punch, puncher).hand;
      const pushed = 12 * clamp((time - hit) / 0.1) * (1 - ease((time - 1.1) / 0.6));
      drawFighter(
        pen,
        x + 66 + pushed,
        ground,
        stanceAt(
          [
            [hit, guard],
            [hit + 0.1, hurt],
            [1.05, hurt],
            [1.6, guard],
          ],
          time,
        ),
        { size, sword: 0, facing: -1, colors: fighterColors.purple, hurt: time > hit && time < 1.2 },
      );
      drawFighter(pen, 200, ground, stance, puncher);

      const age = (time - hit) / 0.3;
      if (!on || age <= 0 || age >= 1) return;
      const grown = Math.min(1, age * 5) * (1 - age ** 3);
      const star = (reach: number, waist: number, color: string) => {
        c.fillStyle = color;
        c.beginPath();
        for (let i = 0; i < 22; i++) {
          const angle = (i / 22) * Math.PI * 2 + 0.12;
          const spike = i % 2 ? waist * (1 - age * 0.7) : reach * (0.62 + 0.38 * scatter(i + 3));
          c.lineTo(x + 14 + Math.cos(angle) * spike * grown, y + Math.sin(angle) * spike * grown);
        }
        c.fill();
      };
      star(178, 60, '#ff7a1a');
      star(136, 46, '#ffd84a');
      star(92, 32, '#ffffff');
      // Slivers thrown off the point of contact
      c.strokeStyle = '#ffe9a0';
      c.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const angle = (i / 9) * Math.PI * 2 + 0.4;
        const far = 30 + (190 + 60 * scatter(i)) * (1 - (1 - age) ** 2);
        c.lineWidth = 9 * (1 - age);
        c.beginPath();
        c.moveTo(x + 14 + Math.cos(angle) * far, y + Math.sin(angle) * far);
        c.lineTo(x + 14 + Math.cos(angle) * (far + 30), y + Math.sin(angle) * (far + 30));
        c.stroke();
      }
    },
  },
});
