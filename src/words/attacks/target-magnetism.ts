import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances } from '../../pictures/fight';

export default defineWord({
  name: 'Target magnetism',
  summary: 'Attacks glide onto the target',
  meaning:
    'When you attack, the game quietly turns and slides your character so the blow reaches the nearest enemy, even if you stood too far away. Also called soft lock-on.',
  ask: 'Add target magnetism: on attack, pick the nearest enemy in the aimed direction, then turn and slide to striking distance during the wind-up. Do not pull from across the room.',
  right: ['Each blow stops at exactly striking distance', 'The slide is hidden inside the attack'],
  wrong: [
    'Swings that cut empty air just short of the enemy',
    'The same fixed step every time (that is an attack lunge)',
    'Being yanked across the whole room',
  ],
  searches:
    'soft lock-on motion warping snap to target homing attack slides toward enemy misses whiff out of range auto aim melee batman arkham sticky',
  confusedWith: ['attack-lunge', 'generous-hitbox', 'hook-pull'],
  order: 35,
  picture: {
    kind: 'motion',
    background: '#3d3a9e',
    loop: 3.4,
    still: 0.76,
    frames: [0.1, 0.52, 0.76, 1.6, 1.95],
    draw(pen, time, on) {
      const { c, floor, ease, mix, clamp } = pen;
      const ground = 440;
      const size = 0.92;
      floor(ground);
      // Two blows, each at an enemy a different distance away
      const [first, second] = [0.66, 1.84];
      const dash = 0.22;
      const [left, right] = [100, 656];
      const stops = on ? [375, 452, 304] : [375, 375, 375];
      const glide = (lands: number) => ease((time - lands + dash) / (dash * 0.9));
      let x = mix(mix(stops[0]!, stops[1]!, glide(first)), stops[2]!, glide(second));
      const home = ease((time - 2.65) / 0.6);
      x = mix(x, 375, home);
      const facing = time > 1.3 && time < 3 ? -1 : 1;
      const swing = (lands: number) =>
        [
          [lands - 0.42, stances.guard],
          [lands - 0.2, stances.windUp],
          [lands - 0.07, stances.windUp],
          [lands, stances.strike, 'fast'],
          [lands + 0.45, stances.strike],
          [lands + 0.7, stances.guard],
        ] as Parameters<typeof stanceAt>[0];
      const pose = stanceAt(time < 1.38 ? swing(first) : swing(second), time);
      const enemies = [
        { x: right, side: -1 as const, lands: first, way: 1 },
        { x: left, side: 1 as const, lands: second, way: -1 },
      ];
      for (const enemy of enemies) {
        const since = time - enemy.lands;
        const hit = on && since >= 0;
        const shove = hit ? 22 * (1 - (1 - clamp(since / 0.25)) ** 3) * (1 - ease((since - 0.7) / 0.4)) : 0;
        const hurt = hit && since < 0.8;
        drawFighter(pen, enemy.x + shove * enemy.way, ground, hurt ? stances.hurt : stances.guard, {
          facing: enemy.side,
          size,
          sword: 0,
          colors: fighterColors.purple,
          hurt,
        });
        // The pull: a ring under the chosen enemy and the ghosts of the slide
        if (on && since > -0.42 && since < 0.5) {
          c.strokeStyle = '#7dffb0';
          c.lineWidth = 9;
          c.beginPath();
          c.ellipse(enemy.x, ground + 14, 68, 17, 0, 0, 7);
          c.stroke();
          const [from, to] = enemy.way > 0 ? [stops[0]!, stops[1]!] : [stops[1]!, stops[2]!];
          c.setLineDash([20, 14]);
          c.beginPath();
          c.moveTo(from, ground + 46);
          c.lineTo(enemy.x - enemy.way * 40, ground + 46);
          c.stroke();
          c.setLineDash([]);
          for (const part of [0, 0.5])
            if (glide(enemy.lands) > part + 0.1)
              drawFighter(pen, mix(from, to, part), ground, stances.windUp, {
                facing,
                size,
                alpha: 0.2 + part * 0.2,
              });
        }
      }
      drawFighter(pen, x, ground, pose, { facing, size });
      for (const enemy of enemies) {
        const since = time - enemy.lands;
        if (on && since >= 0 && since < 0.22)
          drawBurst(pen, enemy.x - enemy.way * 14, 268, 88 * (1 - since * 1.6));
      }
    },
  },
});
