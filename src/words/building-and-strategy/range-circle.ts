import { defineWord } from '../../dictionary/word';
import { enemyRed, rect, disc, hoop, line, along, type Point } from '../../pictures/sketch';
import { drawFromAbove } from '../../pictures/top-down';

export default defineWord({
  name: 'Range circle',
  summary: 'Ring shows how far it reaches',
  meaning:
    'A circle around a tower or unit shows exactly how far it can shoot or see, so you know what it will cover before you put it there.',
  ask: 'Add a range circle: when a tower is selected or being placed, draw a translucent disc with a crisp edge at its exact range, and attack exactly when an enemy crosses that edge.',
  right: ['Shooting starts right at the edge', 'Shown only while selected or placing'],
  wrong: ['An edge that does not match the real range', 'Circles on every tower all the time'],
  searches:
    'tower defense attack radius turret reach how far can it shoot area coverage bloons ring around unit distance',
  confusedWith: ['marquee-selection', 'attack-marker', 'movement-range-tiles', 'ghost-placement'],
  order: 40,
  picture: {
    kind: 'motion',
    background: '#4e7d5b',
    loop: 4,
    still: 1.7,
    frames: [0.3, 1.1, 1.8, 2.5, 3.5],
    draw(pen, time, on) {
      const { c } = pen;
      const [tx, ty, range] = [400, 250, 190];
      line(
        c,
        [
          [-300, 420],
          [240, 420],
          [330, 380],
          [560, 380],
          [640, 330],
          [1200, 330],
        ],
        74,
        '#d9bd84',
      );
      if (on) {
        disc(c, tx, ty, range, '#ffffff30');
        hoop(c, tx, ty, range, 7, '#ffffff');
      }
      const path: Point[] = [
        [-120, 420],
        [240, 420],
        [330, 380],
        [560, 380],
        [640, 330],
        [980, 330],
      ];
      const enemies = [0, 0.12, 0.24].map((back) => along(path, time / 4 + 0.12 - back));
      const inRange = enemies.find(([x, y]) => Math.hypot(x - tx, y - ty) < range);
      const aim = inRange ? Math.atan2(inRange[1] - ty, inRange[0] - tx) : 1.9;
      for (const [x, y, facing] of enemies) drawFromAbove(pen, x, y, facing, { size: 24, color: enemyRed });
      if (inRange && time % 0.4 < 0.2)
        line(
          c,
          [
            [tx + Math.cos(aim) * 50, ty + Math.sin(aim) * 50],
            [inRange[0], inRange[1]],
          ],
          8,
          '#fff2a0',
        );
      rect(c, tx - 44, ty - 44, 88, 88, '#3b4a5c', 14);
      line(
        c,
        [
          [tx, ty],
          [tx + Math.cos(aim) * 54, ty + Math.sin(aim) * 54],
        ],
        26,
        '#1f2937',
      );
      disc(c, tx, ty, 28, '#ffc93c');
    },
  },
});
