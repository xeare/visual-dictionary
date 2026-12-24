import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';
import { drawGunner, muzzleReach } from '../../pictures/gunner';
import { enemyRed, disc, line, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Hitscan',
  summary: 'Shot lands the instant you fire',
  meaning:
    'There is no flying bullet. The moment you pull the trigger, the game draws a straight line and whatever it touches is hit at once, however far away. The opposite is a projectile, which takes time to arrive.',
  ask: 'Make the gun hitscan: on firing, cast a ray and hit the first thing on it in the same frame, then draw a tracer that fades within 100 ms.',
  right: ['Aim straight at a moving target and you hit', 'No delay at any distance'],
  wrong: [
    'Bullets arriving late and missing behind the target',
    'A slow bullet you can dodge (that is a projectile)',
  ],
  searches:
    'instant hit raycast bullet no travel time laser gun rifle bullets miss moving target projectile vs hitscan sniper',
  confusedWith: ['bullet-tracer', 'leading-the-target', 'laser-sight'],
  order: 32,
  picture: {
    kind: 'motion',
    background: '#2f4858',
    loop: 3,
    still: 0.86,
    frames: [0.5, 0.86, 1.05, 1.3, 2.4],
    draw(pen, time, on) {
      const { c, clamp } = pen;
      drawTiles(pen);
      const fires = 0.8;
      const target = (t: number): Point => [620, 60 + t * 215];
      const from: Point = [130, 260];
      const mark = target(fires);
      const aimAt = target(Math.min(time, fires));
      const aim = Math.atan2(aimAt[1] - from[1], aimAt[0] - from[0]);
      const since = time - fires;
      const hit = on && since > 0;
      const at = hit ? mark : target(time);
      if (since > 0) {
        const tip: Point = [from[0] + Math.cos(aim) * muzzleReach, from[1] + Math.sin(aim) * muzzleReach];
        if (on) {
          c.globalAlpha = 1 - clamp((since - 0.25) / 0.35);
          line(c, [tip, mark], 10, '#fff2a0');
          c.globalAlpha = 1;
        } else {
          const far = since * 620;
          const [bx, by] = [tip[0] + Math.cos(aim) * far, tip[1] + Math.sin(aim) * far];
          line(c, [tip, [bx, by]], 5, '#ffffff60', [2, 14]);
          disc(c, bx, by, 14, '#fff2a0');
        }
      }
      drawFromAbove(pen, ...at, hit ? Math.PI : Math.PI / 2, { size: 46, color: enemyRed, hurt: hit });
      if (hit && since < 0.35) drawBurst(pen, at[0] - 40, at[1], 66 - since * 60, '#ffd84a');
      drawGunner(pen, ...from, aim, { size: 44, kick: clamp(1 - Math.abs(since - 0.04) / 0.12) });
    },
  },
});
