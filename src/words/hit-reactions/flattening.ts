import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances } from '../../pictures/fight';

export default defineWord({
  name: 'Flattening',
  summary: 'Squashed thin as a pancake',
  meaning:
    'Something heavy lands on the character and presses it into a thin, wide pancake on the floor. It stays flat for a moment, then pops back to its normal shape with a wobble. A cartoon way to show a huge hit without harm.',
  ask: 'Add flattening: on a heavy hit from above, squash the target to about a tenth of its height and much wider, hold about half a second, then spring it back with a small overshoot.',
  right: ['Very thin and clearly wider', 'Holds, then springs back taller than normal for an instant'],
  wrong: [
    'Shrinking in every direction',
    'Only a slight squeeze (that is squash and stretch)',
    'Falling over',
  ],
  searches:
    'flattened pancake squashed crushed anvil cartoon looney tunes squish steamroller hammer mario thwomp paper thin piano falling weight',
  confusedWith: ['squash-and-stretch', 'crumple', 'ground-bounce', 'wall-splat'],
  order: 88,
  picture: {
    kind: 'motion',
    background: '#c2703a',
    loop: 3.4,
    still: 1.72,
    frames: [0.35, 0.57, 0.95, 1.72, 2.04],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      const [ground, size, x, meets, down, lifts, pops] = [450, 1.05, 380, 0.52, 0.6, 1.15, 1.95];
      floor(ground);
      const height = 252 * size;
      const flat = 0.13;
      let tall = 1;
      if (on && time > meets) {
        if (time < down) tall = 1 - (1 - flat) * clamp((time - meets) / (down - meets));
        else if (time < pops) tall = flat;
        else {
          const since = time - pops;
          tall = 1 - (1 - flat) * Math.exp(-7 * since) * Math.cos(17 * since);
        }
      }
      const pose = on
        ? stances.guard
        : stanceAt(
            [
              [meets, stances.guard],
              [meets + 0.08, { ...stances.crouch, lean: 0.6 }, 'fast'],
              [1.2, { ...stances.crouch, lean: 0.6 }],
              [1.7, stances.guard],
            ],
            time,
          );
      const wide = Math.min(2.5, 1 / Math.sqrt(Math.max(tall, 0.05))) * (tall < 0.3 ? 1.05 : 1);
      const pancake = on && time >= down && time < pops;
      if (pancake) {
        // Arms, legs and face, all pressed out flat
        const thick = height * flat;
        c.fillStyle = '#8a3fa3';
        for (const [side, reach] of [
          [-1, 178],
          [1, 178],
          [-1, 150],
          [1, 150],
        ] as const) {
          c.beginPath();
          c.ellipse(x + side * reach, ground - (reach > 160 ? 9 : 20), 42, 9, 0, 0, 7);
          c.fill();
        }
        c.fillStyle = '#c86be0';
        c.beginPath();
        c.roundRect(x - 168, ground - thick, 336, thick, thick / 2);
        c.fill();
        c.strokeStyle = '#17130f';
        c.lineWidth = 6;
        c.lineCap = c.lineJoin = 'round';
        for (const side of [-1, 1]) {
          c.beginPath();
          c.lineTo(x + side * 44, ground - thick * 0.78);
          c.lineTo(x + side * 20, ground - thick * 0.52);
          c.lineTo(x + side * 44, ground - thick * 0.26);
          c.stroke();
        }
      }
      c.save();
      c.translate(x, ground);
      c.scale(wide, tall);
      if (!pancake)
        drawFighter(pen, 0, 0, pose, {
          facing: -1,
          size,
          sword: 0,
          colors: fighterColors.purple,
          hurt: time > meets && time < (on ? 2.6 : 1.5),
        });
      c.restore();
      if (on && time > down + 0.1 && time < pops + 0.05) {
        // How tall it should be
        c.setLineDash([14, 14]);
        c.strokeStyle = '#ffffff88';
        c.lineWidth = 6;
        c.beginPath();
        c.roundRect(x - 62, ground - height, 124, height, 40);
        c.stroke();
        c.setLineDash([]);
      }
      // A heavy weight: falls, rests, and is lifted away
      const bottom =
        time < meets
          ? ground - height - 520 * (1 - (time / meets) ** 2)
          : on
            ? time < lifts
              ? ground - height * tall
              : ground - height * flat - 900 * clamp((time - lifts) / 0.6) ** 2
            : ground -
              height +
              34 -
              130 * Math.sin(clamp((time - meets) / 0.5) * Math.PI * 0.5) -
              700 * clamp((time - 0.8) / 0.5) ** 2;
      c.fillStyle = '#2b2a33';
      c.beginPath();
      c.lineTo(x - 128, bottom);
      c.lineTo(x - 92, bottom - 138);
      c.lineTo(x + 92, bottom - 138);
      c.lineTo(x + 128, bottom);
      c.fill();
      c.strokeStyle = '#2b2a33';
      c.lineWidth = 18;
      c.beginPath();
      c.arc(x, bottom - 146, 30, Math.PI, 0);
      c.stroke();
      c.fillStyle = '#ffffff22';
      c.beginPath();
      c.lineTo(x - 128, bottom);
      c.lineTo(x - 92, bottom - 138);
      c.lineTo(x - 62, bottom - 138);
      c.lineTo(x - 84, bottom);
      c.fill();
      const since = time - (on ? down : meets);
      if (since > 0 && since < 0.3)
        for (const side of [-1, 1])
          drawBurst(
            pen,
            x + side * (on ? 185 : 90),
            on ? ground - 14 : ground - height,
            (on ? 62 : 34) * (1 - since * 1.8),
          );
    },
  },
});
