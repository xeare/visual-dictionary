import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';
import { drawFromAbove, drawHealth, drawTiles } from '../../pictures/top-down';

const [loop, playerX, playerY, coverX] = [4, 96, 300, 452];
const [shotEvery, flight] = [0.5, 0.28];

export default defineWord({
  name: 'Taking cover',
  summary: 'Hides behind things between shots',
  meaning:
    'An enemy under fire runs to something solid, stays behind it, and leans out only to shoot. It looks like it wants to live, and you have to wait for the gap.',
  ask: 'Make enemies take cover: when shot at, run to the nearest solid object, stay behind it, lean out to fire for about a second, then duck back. Never stand in the open to shoot.',
  right: ['A solid object is between you and it', 'It comes out only for a moment to shoot'],
  wrong: [
    'Standing in the open trading shots',
    'Hiding on the wrong side of the object',
    'Staying hidden forever',
  ],
  searches:
    'enemy hides behind crate wall cover shooter gears of war duck lean out peek smart ai just stands there shooting survive',
  confusedWith: ['flanking', 'kiting', 'crouch'],
  order: 36,
  picture: {
    kind: 'motion',
    background: '#2c5f80',
    loop,
    still: 1.2,
    frames: [0.3, 0.75, 1.2, 2, 2.8],
    draw(pen, time, on) {
      const { c, ease, mix, limb } = pen;
      drawTiles(pen);
      // Runs behind the crate, then leans out once, then resets
      const hidden = ease((time - 0.35) / 0.5) * (1 - ease((time - 3.5) / 0.4));
      const peek = ease((time - 1.5) / 0.2) - ease((time - 2.4) / 0.2);
      const enemyAt = (): [number, number] =>
        on ? [mix(590, 560, hidden), mix(120, 300, hidden) - peek * 118] : [590, 120];
      const [x, y] = enemyAt();
      const aim = Math.atan2(y - playerY, x - playerX);
      const facing = Math.atan2(playerY - y, playerX - x);
      let lost = 0;
      for (let i = 0; i < 7; i++) {
        const since = time - 0.15 - i * shotEvery;
        if (since < 0) continue;
        const safe = on && i > 0 && !(i > 2 && i < 5 && peek > 0.5);
        const reach = safe ? coverX - 62 - playerX : Math.hypot(x - playerX, y - playerY) - 46;
        const way = safe ? 0 : aim;
        const at = (far: number): [number, number] => [
          playerX + Math.cos(way) * far,
          playerY + Math.sin(way) * far,
        ];
        if (since < flight) {
          const far = mix(56, reach, since / flight);
          limb([at(far), at(Math.max(50, far - 30))], 14, '#ffe27a');
        } else if (since < flight + 0.14) drawBurst(pen, ...at(reach), safe ? 30 : 44);
        if (!safe && since > flight) lost++;
      }
      if (on && hidden > 0.3)
        for (const part of [0, 0.4])
          drawFromAbove(pen, mix(590, 560, part), mix(120, 300, part), facing, {
            size: 46,
            color: '#e0563f',
            alpha: 0.25,
          });
      // The enemy's own shots
      const shooting = on ? peek > 0.9 : time > 0.4 && time < 3.4;
      const flown = (time % 0.4) / 0.3;
      if (shooting && flown < 1) {
        const far = mix(60, Math.hypot(x - playerX, y - playerY) - 40, flown);
        const at = (reach: number): [number, number] => [
          x + Math.cos(facing) * reach,
          y + Math.sin(facing) * reach,
        ];
        limb([at(far), at(Math.max(54, far - 26))], 12, '#ff9a8a');
      }
      drawFromAbove(pen, x, y, facing, { size: 46, color: '#e0563f' });
      c.fillStyle = '#0004';
      c.fillRect(coverX - 52, 242, 116, 142);
      c.fillStyle = '#d29a55';
      c.fillRect(coverX - 60, 230, 116, 142);
      c.strokeStyle = '#80501f';
      c.lineWidth = 11;
      c.strokeRect(coverX - 54, 236, 104, 130);
      c.beginPath();
      c.moveTo(coverX - 50, 240);
      c.lineTo(coverX + 46, 362);
      c.stroke();
      const health = time > 3.6 ? 1 : 1 - Math.min(0.92, lost * 0.15);
      drawHealth(pen, x, y - 74, health, '#ff5a4a');
      drawFromAbove(pen, playerX, playerY, on && !peek && hidden > 0.5 ? 0 : aim, { size: 44 });
    },
  },
});
