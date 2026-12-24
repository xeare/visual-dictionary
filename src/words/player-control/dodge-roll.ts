import { defineWord } from '../../dictionary/word';
import {
  blendStance,
  drawBurst,
  drawFighter,
  fighterColors,
  fighterPoints,
  stanceAt,
  stances,
  type Stance,
} from '../../pictures/fight';

/** Curled up; rolling turns the whole picture of it around the middle of the ball. */
const ball: Stance = {
  hip: 100,
  lean: 1.7,
  feet: [
    [74, 24],
    [52, 16],
  ],
  hands: [
    [-34, -52],
    [-48, -40],
  ],
  sword: 0,
  turn: 0,
};
const safe: [string, string, string] = ['#d9fbff', '#8fdcec', '#b8f2fb'];

export default defineWord({
  name: 'Dodge roll',
  summary: 'Tumbles through an attack unharmed',
  meaning:
    'A quick roll in one direction. For part of it the character cannot be hurt, so good timing carries you straight through a swing. A short recovery follows.',
  ask: 'Add a dodge roll: about 0.6 seconds of tumbling movement, unable to be hurt from the start through roughly the first two thirds, then a short vulnerable recovery. Do not make all of it safe.',
  right: [
    'Curls up and turns over once',
    'The weapon passes without a hit',
    'Ends in a crouch before standing up',
  ],
  wrong: [
    'Sliding sideways in a standing pose',
    'Getting hit in the middle of the roll',
    'A straight burst just to go fast (that is a dash)',
  ],
  searches:
    'evade somersault tumble roll out of the way dark souls elden ring avoid attack duck invincible sidestep escape',
  confusedWith: ['dash', 'invincibility-frames', 'animation-canceling', 'air-recovery', 'ground-slide'],
  order: 95,
  picture: {
    kind: 'motion',
    background: '#58681a',
    loop: 3.2,
    still: 0.98,
    frames: [0.5, 0.91, 0.99, 1.5, 1.9],
    draw(pen, time, on) {
      const { c, floor, clamp, ease, mix } = pen;
      const [ground, foe, from, to] = [430, 472, 185, 655];
      const [rolls, lasts, hits] = [0.8, 0.64, 0.92];
      const raised: Stance = { ...stances.windUp, sword: 1.9 };
      const sweep: Stance = { ...stances.strike, sword: -0.12 };
      floor(ground);
      const fade = clamp(time / 0.12) * clamp((3.2 - time) / 0.2);
      const swing = stanceAt(
        [
          [0.1, stances.guard],
          [0.6, raised],
          [0.78, raised],
          [hits, sweep, 'fast'],
          [1.5, sweep],
          [1.9, stances.guard],
        ],
        time,
      );
      const enemy = { facing: -1, colors: fighterColors.purple, alpha: fade, sword: 150 } as const;
      const part = clamp((time - rolls) / lasts);
      const where = (p: number) => mix(from, to, p * (1.25 - 0.25 * p));
      if (on) {
        // The way through
        c.strokeStyle = '#ffffff90';
        c.lineWidth = 7;
        c.lineCap = 'round';
        c.setLineDash([2, 17]);
        c.beginPath();
        c.moveTo(from, ground + 34);
        c.lineTo(to, ground + 34);
        c.stroke();
        c.setLineDash([]);
        c.strokeStyle = '#a8f4ff';
        c.lineWidth = 15;
        c.beginPath();
        c.moveTo(from, ground + 34);
        c.lineTo(where(0.68), ground + 34);
        c.stroke();
      }
      drawFighter(pen, foe, ground, swing, enemy);
      if (time > 0.9 && time < 1.15) {
        const { hand } = fighterPoints(foe, ground, sweep, enemy);
        c.strokeStyle = `rgba(255, 255, 255, ${0.6 * (1 - clamp((time - hits) / 0.23))})`;
        c.lineWidth = 26;
        c.beginPath();
        c.arc(hand[0], hand[1], 118, Math.PI * 0.98, Math.PI * 1.55);
        c.stroke();
      }
      const roll = (p: number, colors: [string, string, string], alpha: number) => {
        const tuck = Math.min(ease(p / 0.2), 1 - ease((p - 0.82) / 0.18));
        const body = blendStance(p < 0.5 ? stances.guard : stances.crouch, ball, tuck);
        const x = where(p);
        c.save();
        c.translate(x + 54, ground - 68);
        c.rotate(Math.PI * 2 * clamp((p - 0.08) / 0.84));
        c.translate(-x - 54, 68 - ground);
        drawFighter(pen, x, ground, body, { sword: 0, colors, alpha });
        c.restore();
      };
      if (on) {
        if (part > 0 && time < 1.7)
          for (const p of [0.12]) if (p < part - 0.1) roll(p, safe, 0.3 * clamp((1.7 - time) / 0.3));
        const untouchable = part > 0.04 && part < 0.68;
        if (untouchable) {
          c.fillStyle = '#a8f4ff55';
          c.beginPath();
          c.arc(where(part) + 54, ground - 74, 98, 0, 7);
          c.fill();
        }
        const rises = ease((time - rolls - lasts - 0.12) / 0.3);
        const turned = time > rolls + lasts + 0.25;
        const colors = untouchable ? safe : fighterColors.yellow;
        if (part > 0 && part < 1) roll(part, colors, 1);
        else
          drawFighter(
            pen,
            where(part),
            ground,
            blendStance(stances.crouch, stances.guard, part ? rises : 1),
            {
              sword: 0,
              facing: turned ? -1 : 1,
              alpha: fade,
            },
          );
      } else {
        const since = time - hits + 0.03;
        const hit = since > 0;
        const back = hit ? 70 * (1 - Math.exp(-since * 5)) : 0;
        const pose = hit
          ? blendStance(
              blendStance(stances.guard, stances.hurt, ease(since / 0.08)),
              stances.guard,
              ease((since - 0.9) / 0.5),
            )
          : stances.guard;
        drawFighter(pen, from - back, ground, pose, { sword: 0, hurt: hit && since < 1, alpha: fade });
        if (hit && since < 0.35) drawBurst(pen, from + 34, ground - 150, 92 * (1 - since * 0.8));
      }
    },
  },
});
