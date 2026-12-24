import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, write } from '../../pictures/sketch';

export default defineWord({
  name: 'Confetti',
  summary: 'Colored paper flutters down',
  meaning:
    'Bits of colored paper shoot up, spread out and flutter slowly down, turning as they fall. It says you won before you read a single word.',
  ask: 'Add confetti on success: fire paper pieces in 5 or 6 bright colors from both lower corners, slow them quickly with air drag, then let them flutter and spin down for 2 to 3 seconds.',
  right: ['A fast burst followed by a slow flutter', 'Pieces flip between their wide and thin side'],
  wrong: ['Dots that fall straight like rain', 'It never stops, or covers the buttons'],
  searches:
    'celebration party victory win streamers paper congratulations popper duolingo success ticker tape',
  confusedWith: ['loot-fountain', 'particles', 'falling-leaves', 'level-up-burst'],
  order: 90,
  picture: {
    kind: 'motion',
    background: '#f4efe2',
    loop: 3.6,
    still: 1,
    frames: [0.2, 0.5, 1, 1.8, 2.8],
    draw({ c, clamp }, time, on) {
      rect(c, 230, 170, 300, 180, '#3a6ee8', 30);
      write(c, 'You win!', 380, 262, 62);
      if (!on || time < 0.15) return;
      const t = time - 0.15;
      const colors = ['#ff4f6d', '#ffc02e', '#2fc98a', '#3fa7ff', '#a45cff', '#ff8a34'];
      for (let i = 0; i < 130; i++) {
        const side = i % 2 ? 1 : -1;
        const a = -Math.PI / 2 - side * (0.12 + scatter(i) * 0.72);
        const push = 380 + scatter(i + 300) * 560;
        const slowed = (1 - Math.exp(-t * 3.2)) / 1.6;
        const x = 380 + side * 400 + Math.cos(a) * push * slowed * 1.35 + Math.sin(t * 3 + i) * 20 * clamp(t);
        const y = 560 + Math.sin(a) * push * slowed * 1.7 + (90 + scatter(i + 77) * 60) * t * t * 0.5;
        c.save();
        c.translate(x, y);
        c.rotate(i + t * (2 + scatter(i + 5) * 3));
        c.scale(1, Math.cos(t * (4 + scatter(i + 11) * 4) + i));
        rect(c, -12, -8, 24, 16, colors[i % 6]!, 2);
        c.restore();
      }
    },
  },
});
