import { defineWord } from '../../dictionary/word';
import { drawGunner } from '../../pictures/gunner';
import { enemyRed, disc, hoop, write, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Twin-stick aiming',
  summary: 'Move one way, shoot another',
  meaning:
    'One stick moves you and the other aims, independently, so you can back away from enemies while firing at them. With a keyboard, the mouse takes the place of the second stick.',
  ask: 'Add twin-stick aiming: the left stick moves at full speed in any direction, the right stick turns the upper body and fires that way immediately, and letting go of it faces the direction of movement.',
  right: ['Running away while shooting backward works', 'The body turns at once, without lag'],
  wrong: ['Shots only in the walking direction', 'Slowing down while aiming'],
  searches:
    'dual stick shooter move and aim separately binding of isaac geometry wars wasd mouse top down kite enter the gungeon',
  confusedWith: ['tank-controls', 'circle-strafing', 'lock-on-reticle'],
  order: 124,
  picture: {
    kind: 'motion',
    background: '#40356b',
    loop: 4,
    still: 1,
    frames: [0.3, 1.1, 1.9, 2.7, 3.6],
    draw(pen, time, on) {
      const { c } = pen;
      drawTiles(pen);
      const a = (time / 4) * Math.PI * 2;
      const at = (t: number): Point => [
        330 + Math.cos((t / 4) * 6.283) * 190,
        190 + Math.sin((t / 4) * 6.283) * 110,
      ];
      const [x, y] = at(time);
      const moving = Math.atan2(Math.cos(a) * 110, -Math.sin(a) * 190);
      const foe: Point = [350, 195];
      const aimAt = (t: number) => {
        const [px, py] = at(t);
        const b = (t / 4) * 6.283;
        return on ? Math.atan2(foe[1] - py, foe[0] - px) : Math.atan2(Math.cos(b) * 110, -Math.sin(b) * 190);
      };
      const aim = aimAt(time);
      for (let i = 0; i < 7; i++) {
        const shot = Math.floor(time / 0.22) * 0.22 - i * 0.22;
        const far = 70 + (time - shot) * 520;
        const [sx, sy] = at(shot);
        if (on && far > Math.hypot(foe[0] - sx, foe[1] - sy) - 30) continue;
        const way = aimAt(shot);
        disc(c, sx + Math.cos(way) * far, sy + Math.sin(way) * far, 11, '#ffe98a');
      }
      drawFromAbove(pen, ...foe, aim + Math.PI, { size: 36, color: enemyRed });
      drawGunner(pen, x, y, aim, { size: 36 });
      for (const [sx, way, color, name] of [
        [130, moving, '#5fd0ff', 'MOVE'],
        [630, aim, '#ff6a55', 'AIM'],
      ] as const) {
        disc(c, sx, 420, 62, '#15102b');
        hoop(c, sx, 420, 62, 6, '#ffffff60');
        disc(c, sx + Math.cos(way) * 32, 420 + Math.sin(way) * 32, 36, color);
        write(c, name, sx, 512, 32);
      }
    },
  },
});
