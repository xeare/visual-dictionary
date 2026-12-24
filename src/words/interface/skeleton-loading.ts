import { defineWord } from '../../dictionary/word';
import { rect, shape, write, item, type Item } from '../../pictures/sketch';

const rows: [Item, string, string][] = [
  ['sword', 'Iron sword', '240 gold'],
  ['shield', 'Oak shield', '180 gold'],
  ['potion', 'Red potion', '35 gold'],
];

export default defineWord({
  name: 'Skeleton loading',
  summary: 'Gray shapes stand in while loading',
  meaning:
    'While content loads, soft gray shapes show where the pictures and text will go, often with a slow shine passing over them. The wait feels shorter, and nothing jumps when the content arrives.',
  ask: 'Add skeleton loading: gray placeholders with the exact size and position of the real content, a slow shimmer sweeping across about every 1.5 seconds, then a quick fade to the content.',
  right: ['Shapes match what replaces them', 'Nothing moves when it arrives'],
  wrong: ['An empty screen or a lone spinner', 'Shapes that do not match the real layout'],
  searches:
    'placeholder shimmer loading screen gray boxes blank page while loading content jumps store list spinner facebook youtube',
  confusedWith: ['button-states', 'pop-in'],
  order: 98,
  picture: {
    kind: 'motion',
    background: '#eceff3',
    loop: 4,
    still: 1.1,
    frames: [0.3, 1, 1.7, 2.35, 3.4],
    draw({ c, ease }, time, on) {
      const loaded = ease((time - 2.2) / 0.25);
      const shine = ((time / 1.5) % 1) * 1300 - 250;
      for (const [i, [kind, name, cost]] of rows.entries()) {
        const y = 40 + i * 156;
        if (on || loaded) rect(c, 60, y, 640, 136, '#ffffff', 20);
        if (on && loaded < 1) {
          c.save();
          c.beginPath();
          c.roundRect(82, y + 20, 96, 96, 16);
          c.roundRect(204, y + 30, 270, 32, 12);
          c.roundRect(204, y + 80, 150, 26, 12);
          c.clip();
          rect(c, 60, y, 640, 136, '#cfd5dd');
          shape(
            c,
            [
              [shine - 90, y],
              [shine + 60, y],
              [shine, y + 136],
              [shine - 150, y + 136],
            ],
            '#eef1f5',
          );
          c.restore();
        }
        c.globalAlpha = loaded;
        if (loaded) {
          if (on) rect(c, 70, y + 10, 600, 116, '#fff');
          rect(c, 82, y + 20, 96, 96, '#4a5f7a', 16);
          item(c, kind, 130, y + 68, 72);
          write(c, name, 204, y + 48, 40, '#1b222c', { align: 'left' });
          write(c, cost, 204, y + 94, 32, '#b57a12', { align: 'left' });
        }
        c.globalAlpha = 1;
      }
    },
  },
});
