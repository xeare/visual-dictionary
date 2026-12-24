import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';
import { drawGunner } from '../../pictures/gunner';
import { enemyRed, rect, disc, hoop, line, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles, drawHealth } from '../../pictures/top-down';

const foes: Point[] = [
  [500, 260],
  [430, 180],
  [580, 200],
  [440, 350],
  [570, 350],
  [690, 70],
  [330, 60],
];

export default defineWord({
  name: 'Splash damage',
  summary: 'One explosion hurts everyone nearby',
  meaning:
    'The hit damages everything within a circle, not just what it touched, and hurts most in the middle. Also called area of effect, or AoE.',
  ask: 'Add splash damage: at impact, damage everything within the blast radius, full in the center and falling to about a quarter at the edge, with an explosion as large as the real radius.',
  right: ['The explosion is as large as the area it hurts', 'Those near the middle take more'],
  wrong: ['Only the enemy that was touched is hurt', 'Damage reaching well beyond the visible blast'],
  searches:
    'aoe area of effect explosion radius rocket launcher grenade blast group damage falloff multiple enemies boom',
  confusedWith: ['attack-marker', 'shockwave', 'generous-hitbox'],
  order: 88,
  picture: {
    kind: 'motion',
    background: '#7d7a4a',
    loop: 2.8,
    still: 0.95,
    frames: [0.35, 0.7, 0.95, 1.2, 2.1],
    draw(pen, time, on) {
      const { c, mix, clamp } = pen;
      drawTiles(pen);
      const lands = 0.8;
      const since = time - lands;
      const radius = 170;
      if (since > 0 && on) {
        const grow = 1 - Math.exp(-since * 14);
        const fade = 1 - clamp((since - 0.25) / 0.5);
        disc(c, 500, 260, radius * grow, `rgba(255, 138, 46, ${0.75 * fade})`);
        disc(c, 500, 260, radius * 0.66 * grow, `rgba(255, 208, 84, ${0.9 * fade})`);
        disc(c, 500, 260, radius * 0.33 * grow, `rgba(255, 250, 220, ${fade})`);
        hoop(c, 500, 260, radius, 7, '#ffffffc0');
      }
      for (const [i, [x, y]] of foes.entries()) {
        const away = Math.hypot(x - 500, y - 260);
        const hurt = since > 0 && (i === 0 || (on && away < radius));
        drawFromAbove(pen, x, y, Math.PI, { size: 32, color: enemyRed, hurt });
        if (since > 0.1)
          drawHealth(
            pen,
            x,
            y - 52,
            hurt ? (on ? 0.15 + (away / radius) * 0.6 : 0.15) : 1,
            hurt ? '#ff5a3c' : '#7dff7a',
          );
      }
      if (since > 0 && since < 0.25 && !on) drawBurst(pen, 480, 260, 52, '#ffd84a');
      if (time > 0.3 && since < 0) {
        const x = mix(210, 470, (time - 0.3) / (lands - 0.3));
        line(
          c,
          [
            [210, 260],
            [x - 30, 260],
          ],
          14,
          '#ffffff50',
        );
        rect(c, x - 34, 247, 60, 26, '#f4f4f4', 13);
        rect(c, x - 44, 240, 18, 40, '#e2483a', 5);
      }
      drawGunner(pen, 110, 260, 0, {
        size: 46,
        barrel: '#4b5a3a',
        kick: clamp(1 - Math.abs(time - 0.35) / 0.15),
      });
    },
  },
});
