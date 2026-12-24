import { defineWord } from '../../dictionary/word';
import { drawGunner } from '../../pictures/gunner';
import { enemyRed, rect, disc, line, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Laser sight',
  summary: 'Red line to where you aim',
  meaning:
    'A thin beam from the gun ends in a bright dot on whatever you are aiming at. It helps the player aim, and warns the player when an enemy uses one.',
  ask: 'Add a laser sight: a thin line from the muzzle to the first thing it hits, faint along its length with a bright dot at the end, following the barrel exactly. It does no damage.',
  right: ['The dot sits on the first surface in the way', 'It follows every small movement of the gun'],
  wrong: ['The line passing through walls', 'A thick glowing beam that hurts (that is an energy beam)'],
  searches:
    'red dot pointer sniper aim line laser beam targeting where am i aiming hotline helldivers warning',
  confusedWith: ['hitscan', 'energy-beam', 'trajectory-preview'],
  order: 104,
  picture: {
    kind: 'motion',
    background: '#22312b',
    loop: 4,
    still: 1,
    frames: [0.3, 1, 1.8, 2.6, 3.5],
    draw(pen, time, on) {
      const { c } = pen;
      drawTiles(pen);
      const from: Point = [130, 270];
      const aim = Math.sin((time / 4) * Math.PI * 2) * 0.42;
      const things: { at: Point; r: number }[] = [
        { at: [450, 130], r: 52 },
        { at: [620, 290], r: 46 },
        { at: [430, 440], r: 56 },
      ];
      let far = 900;
      for (const {
        at: [x, y],
        r,
      } of things) {
        const [dx, dy] = [x - from[0], y - from[1]];
        const ahead = dx * Math.cos(aim) + dy * Math.sin(aim);
        const side = Math.abs(dy * Math.cos(aim) - dx * Math.sin(aim));
        if (ahead > 0 && side < r) far = Math.min(far, ahead - Math.sqrt(r * r - side * side));
      }
      const end: Point = [from[0] + Math.cos(aim) * far, from[1] + Math.sin(aim) * far];
      for (const [
        i,
        {
          at: [x, y],
          r,
        },
      ] of things.entries()) {
        if (i === 1) drawFromAbove(pen, x, y, Math.PI, { size: r * 0.95, color: enemyRed });
        else {
          rect(c, x - r * 0.9 + 6, y - r * 0.9 + 9, r * 1.8, r * 1.8, '#0004', 10);
          rect(c, x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8, '#8a6a42', 10);
          rect(c, x - r * 0.65, y - r * 0.65, r * 1.3, r * 1.3, '#a58255', 6);
        }
      }
      if (on) {
        line(c, [from, end], 12, '#ff2a3c38');
        line(c, [from, end], 5, '#ff4a55');
        disc(c, ...end, 22, '#ff2a3c70');
        disc(c, ...end, 11, '#ffd6d8');
      }
      drawGunner(pen, ...from, aim, { size: 46, barrel: '#8b98a5' });
    },
  },
});
