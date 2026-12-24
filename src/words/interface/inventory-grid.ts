import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, write, item, type Point, type Item } from '../../pictures/sketch';

const goods: [Item, number][] = [
  ['sword', 1],
  ['potion', 5],
  ['apple', 12],
  ['shield', 1],
  ['key', 2],
  ['gem', 8],
  ['potion', 3],
  ['apple', 4],
  ['gem', 1],
];

export default defineWord({
  name: 'Inventory grid',
  summary: 'Items sorted into equal squares',
  meaning:
    'Everything you carry sits in a grid of equal squares, each with a picture and a count. You can see at once what you have and how much room is left.',
  ask: 'Add an inventory grid: equal slots with an icon and a stack count in the corner, empty slots visible, a clear highlight on the selected one, and drag to move or swap items.',
  right: ['One item per square', 'Empty squares show the room left'],
  wrong: ['Loose items in a heap', 'A long text list', 'Icons in different sizes and styles'],
  searches:
    'backpack bag slots items menu storage minecraft diablo stack count drag drop equipment screen loot',
  confusedWith: ['hotbar', 'rarity-colors', 'radial-menu'],
  order: 100,
  picture: {
    kind: 'motion',
    background: '#5a4632',
    loop: 4,
    still: 1.4,
    frames: [0.3, 1, 1.7, 2.5, 3.4],
    draw({ c }, time, on) {
      rect(c, 70, 20, 620, 480, '#2e2218', 26);
      rect(c, 84, 34, 592, 452, '#8a6d4c', 18);
      const slot = (i: number): Point => [168 + (i % 5) * 106, 116 + Math.floor(i / 5) * 106];
      const chosen = Math.floor(time / 0.8) % 5;
      if (on)
        for (let i = 0; i < 20; i++) {
          const [x, y] = slot(i);
          rect(c, x - 48, y - 48, 96, 96, i === chosen ? '#ffd75e' : '#4b3826', 12);
          rect(c, x - 41, y - 41, 82, 82, '#6b5238', 8);
        }
      for (const [i, [kind, count]] of goods.entries()) {
        const [x, y] = on ? slot(i) : ([180 + scatter(i * 3 + 8) * 400, 110 + ((i * 4) % 9) * 36] as Point);
        c.save();
        c.translate(x, y);
        if (!on) c.rotate((scatter(i) - 0.5) * 2.4);
        item(c, kind, 0, 0, 74);
        c.restore();
        if (on && count > 1)
          write(c, String(count), x + 34, y + 30, 28, '#fff', { align: 'right', edge: true });
      }
    },
  },
});
