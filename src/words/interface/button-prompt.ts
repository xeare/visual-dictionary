import { defineWord } from '../../dictionary/word';
import { ink, rect, write, chest, item } from '../../pictures/sketch';

export default defineWord({
  name: 'Button prompt',
  summary: 'Shows which button does what, here',
  meaning:
    'When you come close to something you can use, a small button picture appears with a word such as Open. It teaches the controls exactly when you need them.',
  ask: 'Add a button prompt: within reach of something usable, show the key or button icon and one verb beside it, match the device in use, show only the nearest one, and hide it when leaving.',
  right: ['It appears only within reach', 'The picture matches keyboard or gamepad'],
  wrong: ['Prompts for everything in the room', 'A keyboard key shown to someone holding a gamepad'],
  searches:
    'press e to interact press x to open contextual hint button icon use key pick up pay respects near door',
  confusedWith: ['quick-time-event', 'tooltip', 'objective-marker'],
  order: 78,
  picture: {
    kind: 'motion',
    background: '#7b4b36',
    loop: 4,
    still: 1.6,
    frames: [0.3, 1.1, 1.7, 2.3, 3.5],
    draw({ c, block, ease, mix }, time, on) {
      rect(c, -900, 430, 3000, 900, '#3b2015');
      for (let i = -1; i < 6; i++) rect(c, i * 170, -200, 16, 630, '#6b3f2c');
      const x = mix(60, 330, ease((time - 0.1) / 1.1));
      const open = ease((time - 2.1) / 0.2);
      chest(c, 520, 430, 170, open);
      block(x, 430, { size: 110 });
      if (open > 0.5) item(c, 'gem', 520, mix(330, 240, ease((time - 2.2) / 0.3)), 84);
      const near = ease((time - 0.95) / 0.15) - open;
      if (on && near > 0) {
        const press = time > 1.95 ? 1 : 0;
        c.save();
        c.translate(520, 215 + Math.sin(time * 4) * 5);
        c.scale(near, near);
        rect(c, -128, -46, 256, 92, '#17130fd8', 24);
        rect(c, -112, -30, 66, 66, '#8f8f98', 14);
        rect(c, -112, -36 + press * 6, 66, 64, '#fff', 14);
        write(c, 'E', -79, -2 + press * 6, 46, ink);
        write(c, 'Open', 34, 2, 46);
        c.restore();
      }
    },
  },
});
