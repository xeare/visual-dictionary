import { defineWord } from '../../dictionary/word';
import { rect, line } from '../../pictures/sketch';

export default defineWord({
  name: 'Pressure plate',
  summary: 'Step on it and something happens',
  meaning:
    'A plate in the floor that sinks when someone or something heavy stands on it, and opens a door or sets off a trap. Stepping off often undoes it, unless you leave a box there.',
  ask: 'Add a pressure plate: it sinks and lights up under weight, triggers its door at once, and springs back when the weight leaves. Show what it is connected to with a line or matching color.',
  right: ['It visibly sinks and lights up', 'You can tell what it controls'],
  wrong: ['Nothing moves underfoot, so the cause is a mystery', 'The door reacts a second later'],
  searches:
    'floor switch button step on opens door weighted cube portal puzzle trigger box on switch trap plate',
  confusedWith: ['button-states', 'gated-area', 'crusher'],
  order: 120,
  picture: {
    kind: 'motion',
    background: '#6f8f86',
    loop: 4,
    still: 1.4,
    frames: [0.3, 0.8, 1.3, 2, 3.2],
    draw({ c, block, ease, mix, clamp }, time, on) {
      rect(c, -900, 440, 3000, 900, '#2b4541');
      const pressed = on ? ease((time - 0.85) / 0.12) : 0;
      const open = ease((time - 1) / 0.6) * (on ? 1 : 0);
      line(
        c,
        [
          [250, 480],
          [560, 480],
          [560, 446],
        ],
        9,
        pressed > 0.5 ? '#8dff9a' : '#1b2f2c',
      );
      rect(c, 190, 440 - 20 + pressed * 14, 120, 22, pressed > 0.5 ? '#8dff9a' : '#d9534a', 6);
      rect(c, 176, 440, 148, 14, '#1b2f2c');
      rect(c, 532, 160 - open * 230, 56, 280, '#c9a25a', 4);
      for (let i = 0; i < 4; i++) rect(c, 532, 190 + i * 66 - open * 230, 56, 12, '#8f6c30');
      rect(c, 520, -300, 80, 460, '#2b4541');
      const x = mix(40, 250, clamp(time / 0.8));
      let y = 440;
      if (time > 0.6) y = 420 + pressed * 14;
      if (x < 190) y = 440;
      block(x, y, { size: 78 });
      if (on && time > 1.7) {
        const gx = mix(420, 720, clamp((time - 1.7) / 1.8));
        block(gx, 440, { size: 62, color: '#7fd0ff' });
      } else block(420, 440, { size: 62, color: '#7fd0ff' });
    },
  },
});
