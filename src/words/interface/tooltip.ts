import { defineWord } from '../../dictionary/word';
import { rect, write, along, item, pointer, type Item } from '../../pictures/sketch';

const kinds: Item[] = ['potion', 'shield', 'sword'];
const facts: [string, string, string][] = [
  ['Red potion', 'Heals you a little', '+50 health'],
  ['Oak shield', 'Blocks arrows', '+12 armor'],
  ['Iron sword', 'Sharp and heavy', '+24 damage'],
];

export default defineWord({
  name: 'Tooltip',
  summary: 'Info box beside the pointer',
  meaning:
    'A small box appears next to whatever you point at, with its name and what it does. It keeps the screen clean until you ask.',
  ask: 'Add a tooltip: after hovering for about 0.3 seconds, show a small box beside the cursor with the name, one line of explanation and key numbers. Keep it inside the screen.',
  right: ['It appears beside the item without covering it', 'It stays inside the screen edges'],
  wrong: ['It flickers when the cursor moves', 'It covers the thing it explains', 'A wall of text'],
  searches: 'hover info popup mouse over description item stats help text box explains what is this icon wow',
  confusedWith: ['speech-bubble', 'button-prompt', 'button-states', 'toast-notification'],
  order: 104,
  picture: {
    kind: 'motion',
    background: '#40566b',
    loop: 4,
    still: 1.5,
    frames: [0.2, 0.7, 1.5, 2.4, 3.4],
    draw({ c, ease, clamp }, time, on) {
      const tip =
        time < 2
          ? along(
              [
                [420, 480],
                [400, 250],
              ],
              ease((time - 0.2) / 0.7),
            )
          : along(
              [
                [400, 250],
                [180, 250],
              ],
              ease((time - 2) / 0.4),
            );
      const over = [0, 1, 2].find(
        (i) => Math.abs(tip[0] - (170 + i * 210)) < 72 && Math.abs(tip[1] - 220) < 72,
      );
      for (const [i, kind] of kinds.entries()) {
        const x = 170 + i * 210;
        rect(c, x - 76, 144, 152, 152, over === i ? '#ffe9a0' : '#1c2a37', 18);
        rect(c, x - 67, 153, 134, 134, '#5f7a92', 12);
        item(c, kind, x, 220, 104);
      }
      const shown = time < 2 ? (time - 1) / 0.12 : (time - 2.6) / 0.12;
      if (on && over !== undefined && shown > 0) {
        c.globalAlpha = clamp(shown);
        const [name, does, stat] = facts[over]!;
        const [x, y] = [Math.min(tip[0] + 46, 415), tip[1] + 66];
        rect(c, x - 5, y - 5, 330, 184, '#ffe9a0', 16);
        rect(c, x, y, 320, 174, '#141c25', 12);
        write(c, name, x + 22, y + 38, 36, '#ffe066', { align: 'left' });
        write(c, does, x + 22, y + 88, 29, '#fff', { align: 'left' });
        write(c, stat, x + 22, y + 136, 32, '#7dff92', { align: 'left' });
        c.globalAlpha = 1;
      }
      pointer(c, tip[0], tip[1], 1.2);
    },
  },
});
