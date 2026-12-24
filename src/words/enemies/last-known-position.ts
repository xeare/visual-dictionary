import { defineWord } from '../../dictionary/word';
import { rect, hoop, shape, write, along, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Last known position',
  summary: 'Searches where it last saw you',
  meaning:
    'When an enemy loses sight of you, it does not magically know where you are. It goes to the spot where it last saw you and looks around, which gives you a chance to slip away.',
  ask: 'Add a last known position: when sight is lost, store where the player was, send the enemy there, let it look around for 3 to 5 seconds, then return to its route.',
  right: ['It goes to the old spot, not to you', 'It gives up after searching'],
  wrong: ['Following you exactly through walls', 'Forgetting you the moment you turn a corner'],
  searches:
    'stealth ai search investigate lost sight ghost silhouette splinter cell enemies always know where i am cheating wallhack',
  confusedWith: ['vision-cone', 'hearing-radius', 'leash-range'],
  order: 75,
  picture: {
    kind: 'motion',
    background: '#2b3b52',
    loop: 4.6,
    still: 2.6,
    frames: [0.3, 1.1, 2, 2.9, 4],
    draw(pen, time, on) {
      const { c, ease, clamp } = pen;
      drawTiles(pen);
      rect(c, 336, 176, 70, 420, '#121a27', 8);
      const run: Point[] = [
        [250, 420],
        [250, 120],
        [540, 120],
        [540, 400],
        [660, 420],
      ];
      const last: Point = [390, 120];
      const [px, py, pf] = along(run, ease(time / 2.6));
      const lost = 1.05;
      const start: Point = [100, 420];
      const chase = clamp((time - 0.5) / 1.9);
      const [gx, gy, gf] = on
        ? along([start, [235, 210], [330, 122]], chase)
        : along([start, [235, 210], [300, 120], [540, 120], [540, 330]], clamp((time - 0.5) / 3.1));
      const looks = on && chase >= 1;
      const facing = looks ? Math.sin((time - 2.4) * 2.6) : time < lost ? Math.atan2(py - gy, px - gx) : gf;
      if (on && time > lost) {
        const fade = 1 - clamp((time - 4.1) / 0.4);
        c.globalAlpha = fade;
        c.setLineDash([12, 10]);
        hoop(c, ...last, 47, 6, '#ffffffd0');
        c.setLineDash([]);
        drawFromAbove(pen, ...last, 0, { size: 36, alpha: 0.4 * fade, color: '#ffffff' });
        c.globalAlpha = 1;
      }
      shape(
        c,
        [
          [gx, gy],
          [gx + Math.cos(facing - 0.4) * 180, gy + Math.sin(facing - 0.4) * 180],
          [gx + Math.cos(facing + 0.4) * 180, gy + Math.sin(facing + 0.4) * 180],
        ],
        '#ffe45c38',
      );
      drawFromAbove(pen, gx, gy, facing, { size: 40, color: '#b45be0' });
      drawFromAbove(pen, px, py, pf, { size: 34 });
      if (looks && time < 4.2) write(c, '?', gx, gy - 72, 62, '#ffe066', { edge: true });
    },
  },
});
