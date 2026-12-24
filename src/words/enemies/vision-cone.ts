import { defineWord } from '../../dictionary/word';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

const [guardX, guardY, range, half] = [150, 270, 440, 0.46];
const crate = { left: 330, right: 430, top: 60, bottom: 170 };

/** How far the guard sees one way before something is in the way. */
function sight(way: number) {
  const [dx, dy] = [Math.cos(way), Math.sin(way)];
  for (let far = 0; far < range; far += 6) {
    const [x, y] = [guardX + dx * far, guardY + dy * far];
    if (x > crate.left && x < crate.right && y > crate.top && y < crate.bottom) return far;
  }
  return range;
}

export default defineWord({
  name: 'Vision cone',
  summary: 'Shows where the guard can see',
  meaning:
    'A wedge on the floor shows exactly what an enemy can see. It turns with the head, stops at walls, and changes color once it spots you, so sneaking past becomes a fair puzzle.',
  ask: 'Add a vision cone: a translucent wedge on the floor from the guard, about 55 degrees wide, that turns with it, stops at walls, and goes from yellow to red when it spots the player.',
  right: ['The wedge stops at walls and crates', 'It turns red the moment you are seen'],
  wrong: [
    'It shines through solid walls',
    'You are spotted while standing outside it',
    'A real beam that lights things up (that is a light beam)',
  ],
  searches:
    'stealth guard sight field of view line of sight fov detection area sneaking metal gear commandos flashlight wedge what the enemy sees spotted unfair',
  confusedWith: [
    'alert-icon',
    'patrol-path',
    'light-beam',
    'attack-marker',
    'fog-of-war',
    'hearing-radius',
    'last-known-position',
  ],
  order: 72,
  picture: {
    kind: 'motion',
    background: '#27504a',
    loop: 4,
    still: 1.1,
    frames: [0.3, 1.1, 1.9, 2.6, 3.4],
    draw(pen, time, on) {
      const { c, mix, ease } = pen;
      drawTiles(pen);
      const facing = -0.08 - 0.52 * Math.cos((time / 4) * Math.PI * 2);
      const sneak = ease((time - 0.5) / 2.9);
      const [x, y] = [520, mix(590, -60, sneak)];
      const away = Math.atan2(y - guardY, x - guardX);
      const seen = Math.abs(away - facing) < half && Math.hypot(x - guardX, y - guardY) < sight(away) + 40;
      if (on) {
        c.fillStyle = seen ? '#ff4a35b0' : '#ffe45c90';
        c.strokeStyle = seen ? '#ffb0a0' : '#fff3b0';
        c.lineWidth = 5;
        c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(guardX, guardY);
        for (let i = 0; i <= 80; i++) {
          const way = facing - half + (i / 80) * half * 2;
          const far = sight(way);
          c.lineTo(guardX + Math.cos(way) * far, guardY + Math.sin(way) * far);
        }
        c.closePath();
        c.fill();
        c.stroke();
      }
      const { left, right, top, bottom } = crate;
      c.fillStyle = '#0004';
      c.fillRect(left + 8, top + 12, right - left, bottom - top);
      c.fillStyle = '#c98a4a';
      c.fillRect(left, top, right - left, bottom - top);
      c.strokeStyle = '#7d4c22';
      c.lineWidth = 10;
      c.strokeRect(left + 5, top + 5, right - left - 10, bottom - top - 10);
      c.beginPath();
      c.moveTo(left + 8, top + 8);
      c.lineTo(right - 8, bottom - 8);
      c.stroke();
      drawFromAbove(pen, guardX, guardY, facing, { size: 52, color: '#b45be0' });
      drawFromAbove(pen, x, y, -Math.PI / 2, { size: 40 });
    },
  },
});
