import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const flying: Stance = { ...stances.flying, turn: 0.75 };
// Back flat on the wall, arms and legs spread along it
const spread: Stance = {
  ...stances.guard,
  hip: 112,
  lean: -0.06,
  feet: [
    [50, 26],
    [2, 0],
  ],
  hands: [
    [30, -80],
    [16, 87],
  ],
};
const slumped: Stance = {
  ...stances.guard,
  hip: 28,
  lean: 0.18,
  feet: [
    [98, 0],
    [74, 0],
  ],
  hands: [
    [26, -84],
    [4, -86],
  ],
};
const [ground, size, impact, wall, from] = [470, 1, 0.5, 570, 270];
const [hitsWall, slides, sits] = [0.75, 1.35, 1.95];
const stuck = 120;

export default defineWord({
  name: 'Wall splat',
  summary: 'Slams flat against the wall',
  meaning:
    'The target is slammed into a wall, sticks there for a moment with arms and legs spread, then slides down. While it hangs there it cannot defend itself.',
  ask: 'Add a wall splat: when a strongly hit target reaches a wall, flatten it against the surface, hold about half a second with cracks around it, then slide it down. Do not bounce it back.',
  right: ['Hangs on the wall for a moment', 'Cracks or dust around the body', 'Slides down and ends slumped'],
  wrong: [
    'Stopping upright in front of the wall',
    'Flying back off it (that is a wall bounce)',
    'Falling before the hit has been seen',
  ],
  searches:
    'wall slam wallstick stuck to the wall pancake flattened like a bug on a windshield cracks slides down wall corner cartoon street fighter drive impact',
  confusedWith: ['wall-bounce', 'knockback', 'decals', 'squash-and-stretch', 'flattening'],
  order: 85,
  picture: {
    kind: 'motion',
    background: '#5c1f3a',
    loop: 3,
    still: 1.1,
    frames: [0.35, 0.62, 0.8, 1.1, 2],
    draw(pen, time, on) {
      const { c, floor, clamp, mix, ease } = pen;
      floor(ground);
      c.fillStyle = '#d8a9a0';
      c.fillRect(wall, -900, 900, 900 + ground);
      const fade = clamp((time - 2.6) / 0.4);
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      const going = clamp((time - impact) / (hitsWall - impact));
      const against = wall - 27 * size;
      const dropped = clamp((time - hitsWall) / 0.16);
      const x = mix(from, against, going) - (on ? 0 : 26 * dropped);
      const down = ease((time - slides) / (sits - slides));
      const height = on
        ? stuck * Math.sin((going * Math.PI) / 2) * (1 - down)
        : stuck * Math.sin((going * Math.PI) / 2) * (1 - dropped ** 2);
      const middle = ground - stuck - 150 * size;
      if (on && time > hitsWall) {
        // Cracks in the wall, and the edge it broke
        const grow = clamp((time - hitsWall) / 0.06);
        c.globalAlpha = 1 - fade;
        for (let i = 0; i < 9; i++) {
          const angle = -1.4 + i * 0.35;
          const length = (i % 2 ? 105 : 170) * grow;
          const at = (r: number, bend: number): [number, number] => [
            wall + Math.cos(angle + bend) * r,
            middle + Math.sin(angle + bend) * r * 1.15,
          ];
          pen.limb(
            [at(0, 0), at(length * 0.45, 0.14), at(length * 0.7, -0.06), at(length, 0.06)],
            7,
            '#5c1f3a',
          );
        }
        if (down > 0.05) {
          c.fillStyle = '#c86be0';
          c.globalAlpha = 0.35 * (1 - fade);
          c.fillRect(wall - 12, middle - 60, 12, stuck * down + 90);
          drawFighter(pen, against, ground - stuck, spread, { ...purple, alpha: 0.28 * (1 - fade) });
        }
        c.globalAlpha = 1;
      }
      if (on && time > impact + 0.15) {
        drawFighter(pen, from, ground, stances.guard, { ...purple, alpha: 0.2 * (1 - fade) });
        if (time > hitsWall)
          drawFighter(pen, mix(from, against, 0.5), ground - 85, flying, {
            ...purple,
            alpha: 0.28 * (1 - fade),
          });
      }
      const target = on
        ? stanceAt(
            [
              [impact, stances.guard],
              [impact + 0.1, flying, 'fast'],
              [hitsWall - 0.04, flying],
              [hitsWall + 0.02, spread],
              [slides, spread],
              [sits, slumped],
            ],
            time,
          )
        : stanceAt(
            [
              [impact, stances.guard],
              [impact + 0.1, flying, 'fast'],
              [hitsWall, flying],
              [hitsWall + 0.14, stances.guard],
            ],
            time,
          );
      // Pressed flat for an instant
      const flat = on && time > hitsWall ? 0.12 * (1 - down) + 0.22 * clamp(1 - (time - hitsWall) / 0.14) : 0;
      c.save();
      c.translate(wall, 0);
      c.scale(1 - flat, 1);
      c.translate(-wall, 0);
      drawFighter(pen, x, ground - height, target, {
        ...purple,
        hurt: time > impact && (on || time < hitsWall),
        alpha: 1 - fade,
      });
      c.restore();
      if (fade) drawFighter(pen, from, ground, stances.guard, { ...purple, alpha: fade });
      const attacker = stanceAt(
        [
          [0, stances.guard],
          [0.34, stances.windUp],
          [impact, stances.strike, 'fast'],
          [impact + 0.6, stances.strike],
          [impact + 1.1, stances.guard],
        ],
        time,
      );
      drawFighter(pen, 105, ground, attacker, { size, sword: 0 });
      const since = time - impact;
      if (since >= 0 && since < 0.18) {
        c.globalAlpha = 1 - since / 0.22;
        drawBurst(pen, 230, 328, 58 + since * 150);
        c.globalAlpha = 1;
      }
    },
  },
});
