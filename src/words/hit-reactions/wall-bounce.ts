import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const flying: Stance = { ...stances.flying, turn: 0.75 };
// Thrown forward off the wall, chest first
const rebound: Stance = {
  ...stances.flying,
  hip: 112,
  lean: 0.3,
  feet: [
    [-34, 30],
    [-62, 40],
  ],
  hands: [
    [34, 74],
    [-10, 84],
  ],
  turn: -0.75,
};
const faceDown: Stance = { ...stances.down, turn: -1.57 };
const [ground, size, impact, wall, from] = [470, 0.8, 0.5, 645, 285];
const [hitsWall, lands] = [0.8, 1.55];
const touch: [number, number] = [wall - 62, 55];
const end = 330;

/** Hip position and height above standing: straight into the wall, then an arc back out. */
function path(time: number, on: boolean): [number, number] {
  if (time < impact) return [from, 0];
  const going = Math.min(1, (time - impact) / (hitsWall - impact));
  if (going < 1) return [from + (touch[0] - from) * going, touch[1] * Math.sin((going * Math.PI) / 2)];
  if (!on) return [touch[0], touch[1] * Math.max(0, 1 - ((time - hitsWall) / 0.22) ** 2)];
  const back = Math.min(1, (time - hitsWall) / (lands - hitsWall));
  return [touch[0] + (end - touch[0]) * back, touch[1] * (1 - back) + 640 * back * (1 - back)];
}

export default defineWord({
  name: 'Wall bounce',
  summary: 'Hits the wall, flies back',
  meaning:
    'The target is knocked into a wall and rebounds off it, back toward the attacker, like a ball. That puts it in reach for another hit.',
  ask: 'Add a wall bounce: when a strongly hit target reaches a wall, show an impact there and throw it back toward the attacker in a short arc. Do not just stop it.',
  right: [
    'Comes back toward the attacker',
    'The wall visibly takes the hit',
    'Rebound is slower than the flight in',
  ],
  wrong: [
    'Stopping at the wall as if at an invisible limit',
    'Sticking to the wall (that is a wall splat)',
    'Bouncing off without touching',
  ],
  searches:
    'ricochet rebound off the wall bounces back pinball comes back corner combo thrown into wall stops dead at wall fighting game',
  confusedWith: ['wall-splat', 'ground-bounce', 'knockback', 'bounce'],
  order: 80,
  picture: {
    kind: 'motion',
    background: '#a84a1a',
    loop: 2.8,
    still: 1.3,
    frames: [0.35, 0.64, 0.81, 1.3, 1.9],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      floor(ground);
      c.fillStyle = '#f0c9a4';
      c.fillRect(wall, -900, 900, 900 + ground);
      c.fillStyle = '#c98f63';
      for (let row = -1; row < 6; row++) {
        c.fillRect(wall, 20 + row * 75, 900, 7);
        c.fillRect(wall + (row % 2 ? 40 : 90), 20 + row * 75, 7, 75);
      }
      const fade = clamp((time - 2.4) / 0.4);
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      const middle = 112 * size;
      const contact: [number, number] = [wall, ground - touch[1] - middle - 26];
      const [x, height] = path(time, on);
      if (time > hitsWall) {
        c.globalAlpha = 0.95 * (1 - fade);
        drawBurst(pen, ...contact, 48 + 60 * clamp(1 - (time - hitsWall) / 0.2));
        c.globalAlpha = 1;
      }
      const lineOf = (start: number, stop: number) => {
        const points: [number, number][] = [];
        for (let t = start; t <= stop; t += 0.02) {
          const [px, ph] = path(t, on);
          points.push([px, ground - ph - middle]);
        }
        return points;
      };
      if (on && time > impact + 0.12) {
        const stop = Math.min(time, hitsWall);
        c.globalAlpha = 0.3 * (1 - fade);
        drawFighter(pen, from, ground, stances.guard, { ...purple, alpha: 0.2 * (1 - fade) });
        c.globalAlpha = 0.6 * (1 - fade);
        pen.limb(lineOf(impact, stop), 7, '#ffffff');
        if (time > hitsWall + 0.15) {
          drawFighter(pen, touch[0], ground - touch[1], flying, { ...purple, alpha: 0.38 * (1 - fade) });
        }
        // The way back, ending just behind the target
        const tail = Math.min(time, lands) - 0.23;
        if (tail > hitsWall + 0.08) {
          c.globalAlpha = 1 - fade;
          pen.arrow(lineOf(hitsWall, tail), 14);
        }
        c.globalAlpha = 1;
      }
      const target = on
        ? stanceAt(
            [
              [impact, stances.guard],
              [impact + 0.1, flying, 'fast'],
              [hitsWall, flying],
              [hitsWall + 0.16, rebound],
              [lands - 0.15, rebound],
              [lands, faceDown, 'fast'],
            ],
            time,
          )
        : stanceAt(
            [
              [impact, stances.guard],
              [impact + 0.1, flying, 'fast'],
              [hitsWall, flying],
              [hitsWall + 0.2, stances.hurt],
              [hitsWall + 0.7, stances.guard],
            ],
            time,
          );
      drawFighter(pen, x, ground - height, target, {
        ...purple,
        hurt: time > impact && (on || time < hitsWall + 0.45),
        alpha: 1 - fade,
      });
      if (fade) drawFighter(pen, from, ground, stances.guard, { ...purple, alpha: fade });
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.34, stances.windUp],
          [impact, stances.strike, 'fast'],
          [impact + 0.4, stances.strike],
          [impact + 0.8, stances.guard],
        ],
        time,
      );
      drawFighter(pen, 140, ground, attacker, { size, sword: 0 });
      const since = time - impact;
      if (since >= 0 && since < 0.18) {
        c.globalAlpha = 1 - since / 0.22;
        drawBurst(pen, 246, 356, 55 + since * 150);
        c.globalAlpha = 1;
      }
    },
  },
});
