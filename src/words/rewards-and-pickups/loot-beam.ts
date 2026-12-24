import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, line, hop, item, type Item } from '../../pictures/sketch';

export default defineWord({
  name: 'Loot beam',
  summary: 'Light column marks a dropped item',
  meaning:
    'A tall beam of colored light stands on a dropped item, so you spot it across the battlefield. The color usually tells you how rare it is.',
  ask: 'Add a loot beam: a thin vertical beam of light rising from each dropped item, in its rarity color, brightest at the ground and fading upward, taller for rarer items.',
  right: ['Visible from across the area, even behind enemies', 'Fades softly toward the top'],
  wrong: [
    'Beams on every worthless scrap',
    'So bright that it hides the item',
    'A beam that fires sideways (that is an energy beam)',
  ],
  searches:
    'diablo legendary drop light pillar item on ground glow destiny engram find loot borderlands colored column cannot see drops',
  confusedWith: ['rarity-colors', 'light-beam', 'objective-marker'],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#1d2433',
    loop: 3.4,
    still: 1.7,
    frames: [0.3, 0.6, 1, 1.7, 2.7],
    draw({ c, ease }, time, on) {
      const ground = 430;
      rect(c, -900, ground - 60, 3000, 900, '#2d3748');
      for (let i = 0; i < 26; i++)
        line(
          c,
          [
            [i * 34 - 20, ground - 58 + scatter(i) * 120],
            [i * 34 - 12, ground - 78 + scatter(i) * 120],
          ],
          5,
          '#46566c',
        );
      for (const [i, [x, kind, color]] of (
        [
          [190, 'potion', '#4aa8ff'],
          [400, 'sword', '#ff9a2e'],
          [600, 'shield', '#b55cff'],
        ] as [number, Item, string][]
      ).entries()) {
        const lands = 0.35 + i * 0.12;
        const [ix, iy] = hop([400, 380], [x, ground], 190, time / lands / 1.3);
        const up = on ? ease((time - lands * 1.3) / 0.35) : 0;
        const tall = [260, 520, 390][i]! * up;
        if (up > 0) {
          for (const [w, strength] of [
            [74, 0.22],
            [40, 0.4],
            [14, 0.95],
          ] as const) {
            const fade = c.createLinearGradient(0, ground, 0, ground - tall);
            const [r, g, b] = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));
            fade.addColorStop(0, w === 14 ? '#ffffffff' : `rgba(${r}, ${g}, ${b}, ${strength})`);
            fade.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${strength})`);
            fade.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
            c.fillStyle = fade;
            c.fillRect(x - w / 2, ground - tall, w, tall);
          }
          c.fillStyle = `${color}77`;
          c.beginPath();
          c.ellipse(x, ground + 4, 62 * up, 17 * up, 0, 0, 7);
          c.fill();
        }
        item(c, kind, ix, iy - 14, 56);
      }
    },
  },
});
