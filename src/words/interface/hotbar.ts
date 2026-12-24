import { defineWord } from '../../dictionary/word';
import { rect, write, item, type Item } from '../../pictures/sketch';

const kinds: Item[] = ['sword', 'shield', 'potion', 'apple', 'key'];

export default defineWord({
  name: 'Hotbar',
  summary: 'Quick slots along the bottom',
  meaning:
    'A short row of squares at the bottom of the screen holds the things you use most, each on its own number key. The chosen one is lit, and it is what you hold.',
  ask: 'Add a hotbar: 5 to 9 slots centered along the bottom, each showing its icon and key number, with the selected slot larger and bright. Number keys and the scroll wheel switch instantly.',
  right: ['The lit square matches what is in your hand', 'Key numbers are visible'],
  wrong: ['Opening a menu for every switch', 'A highlight too faint to notice in a fight'],
  searches:
    'quick slots action bar toolbar minecraft number keys 1 2 3 weapon switch bottom of screen skills bar mmo',
  confusedWith: ['inventory-grid', 'radial-menu', 'cooldown-sweep'],
  order: 102,
  picture: {
    kind: 'motion',
    background: '#79b4d1',
    loop: 4,
    still: 1.3,
    frames: [0.4, 1.2, 2, 2.8, 3.6],
    draw({ c, block }, time, on) {
      rect(c, -900, 330, 3000, 900, '#5b9a55');
      const chosen = Math.floor(time / 0.8) % 5;
      const since = time % 0.8;
      block(380, 330, { size: 130 });
      item(c, kinds[chosen]!, 470, 262 + Math.exp(-since * 14) * 26, 100);
      if (on) {
        rect(c, 125, 392, 510, 112, '#1b2530d0', 18);
        for (const [i, kind] of kinds.entries()) {
          const x = 184 + i * 98;
          const lit = i === chosen;
          const grow = lit ? 52 + Math.exp(-since * 12) * 8 : 43;
          rect(c, x - grow, 448 - grow, grow * 2, grow * 2, lit ? '#ffe066' : '#53616e', 12);
          rect(c, x - grow + 7, 448 - grow + 7, grow * 2 - 14, grow * 2 - 14, '#2c3945', 8);
          item(c, kind, x, 450, 62);
          write(c, String(i + 1), x - grow + 19, 448 - grow + 21, 24, lit ? '#ffe066' : '#fff');
        }
      }
    },
  },
});
