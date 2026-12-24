import { defineWord } from '../../dictionary/word';
import { rect, shape, write } from '../../pictures/sketch';

export default defineWord({
  name: 'Dialogue box',
  summary: 'Speech panel with a portrait',
  meaning:
    'What a character says appears in a wide panel at the bottom of the screen, with their name and face beside it. The game usually waits until you press a button to go on.',
  ask: "Add a dialogue box: a panel across the bottom third with the speaker's portrait and name, at most three short lines, and a small arrow when it waits for a button.",
  right: ['You always know who is speaking', 'At most three lines at once'],
  wrong: ['Text floating over a busy scene', 'The panel covering the speaker'],
  searches:
    'conversation text box npc talk rpg visual novel portrait name speaking window subtitles undertale jrpg',
  confusedWith: ['speech-bubble', 'typewriter-text', 'toast-notification'],
  order: 92,
  picture: {
    kind: 'motion',
    background: '#86c5b0',
    loop: 4.4,
    still: 1.6,
    frames: [0.3, 1.1, 1.9, 2.9, 3.9],
    draw({ c, block, ease, mix }, time, on) {
      rect(c, -900, 300, 3000, 900, '#4a8f78');
      const talking = time < 3 ? Math.abs(Math.sin(time * 9)) * 8 : 0;
      block(250, 300, { size: 110 });
      c.save();
      c.translate(520, 300 - talking);
      c.scale(-1, 1);
      block(0, 0, { size: 130, color: '#c77dff' });
      c.restore();
      const slide = on ? ease((time - 0.25) / 0.25) : 0;
      if (slide > 0) {
        const y = mix(620, 326, slide);
        rect(c, 30, y, 700, 180, '#1d1a2e', 22);
        rect(c, 38, y + 8, 684, 164, '#f8f2df', 16);
        rect(c, 56, y + 24, 132, 132, '#5b3f86', 14);
        c.save();
        c.beginPath();
        c.roundRect(56, y + 24, 132, 132, 14);
        c.clip();
        block(122, y + 172, { size: 116, color: '#c77dff' });
        c.restore();
        rect(c, 206, y - 22, 150, 50, '#5b3f86', 12);
        write(c, 'Mirra', 281, y + 4, 32);
        const second = time > 2.7;
        write(c, second ? 'Take this lantern.' : 'You made it! The gate', 210, y + 66, 35, '#1d1a2e', {
          align: 'left',
        });
        write(c, second ? 'It scares them off.' : 'closes at sunset.', 210, y + 116, 35, '#1d1a2e', {
          align: 'left',
        });
        if (time % 0.8 < 0.55)
          shape(
            c,
            [
              [672, y + 132],
              [700, y + 132],
              [686, y + 150],
            ],
            '#d9486a',
          );
      }
    },
  },
});
