import { defineWord } from '../../dictionary/word';
import { ink, rect, shape, write } from '../../pictures/sketch';

export default defineWord({
  name: 'Speech bubble',
  summary: 'Words in a balloon above heads',
  meaning:
    'Short lines appear in a balloon right above whoever is talking, with a little tail pointing at them. The game does not have to stop, and several people can talk at once.',
  ask: 'Add a speech bubble: a rounded white balloon above the speaker with a tail pointing at them, one short line, that follows them, stays on screen, and fades after 2 to 3 seconds.',
  right: ['The tail points at the speaker', 'It moves along with them'],
  wrong: ['A bubble that covers faces', 'Long paragraphs in a tiny balloon'],
  searches:
    'talk balloon comic bubble above head npc chatter barks chat says floating text animal crossing emote',
  confusedWith: ['dialogue-box', 'tooltip', 'alert-icon'],
  order: 94,
  picture: {
    kind: 'motion',
    background: '#f2a65e',
    loop: 4,
    still: 0.9,
    frames: [0.2, 0.9, 1.7, 2.5, 3.5],
    draw({ c, block, ease, clamp }, time, on) {
      rect(c, -900, 420, 3000, 900, '#a8552f');
      const x1 = 210 + Math.sin(time * 1.57) * 26;
      const talk = time < 2 ? 0 : 1;
      const bob = (who: number) => (talk === who ? Math.abs(Math.sin(time * 9)) * 9 : 0);
      block(x1, 420 - bob(0), { size: 120 });
      c.save();
      c.translate(560, 420 - bob(1));
      c.scale(-1, 1);
      block(0, 0, { size: 120, color: '#5fd0c0' });
      c.restore();
      if (on) {
        const since = time % 2;
        const pop = since < 0.16 ? ease(since / 0.16) * 1.06 : clamp((1.95 - since) / 0.12);
        const [x, wide, words] = talk ? [560, 300, 'Behind you!'] : [x1, 330, 'Seen my hat?'];
        c.save();
        c.translate(x, 262);
        c.scale(pop, pop);
        const left = talk ? -wide + 110 : -100;
        for (const [grow, color] of [
          [7, ink],
          [0, '#fff'],
        ] as const) {
          rect(c, left - grow, -140 - grow, wide + grow * 2, 104 + grow * 2, color, 44);
          shape(
            c,
            [
              [-24 - grow, -44],
              [0, 6 + grow * 1.6],
              [24 + grow, -44],
            ],
            color,
          );
        }
        write(c, words, left + wide / 2, -86, 44, ink);
        c.restore();
      }
    },
  },
});
