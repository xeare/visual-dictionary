import { defineWord } from '../../dictionary/word';
import type { Pen } from '../../pictures/picture';

const [loop, shuts, cut, opened] = [4, 0.7, 1.7, 2.7];

function place({ c, block, floor }: Pen, indoors: boolean, x: number) {
  c.fillStyle = indoors ? '#7a4630' : '#7ccbe8';
  c.fillRect(-900, -900, 3000, 3000);
  if (indoors) {
    c.fillStyle = '#8f573c';
    for (let i = -6; i < 16; i += 2) c.fillRect(i * 62, -900, 62, 1330);
    c.fillStyle = '#ffd98a';
    c.fillRect(520, 130, 130, 130);
    c.fillStyle = '#5a2f1e';
    c.fillRect(578, 130, 14, 130);
    c.fillRect(520, 188, 130, 14);
    c.fillStyle = '#c2453a';
    c.fillRect(60, 330, 180, 100);
  } else {
    c.fillStyle = '#fff';
    for (const [cx, cy] of [
      [150, 110],
      [200, 96],
      [245, 114],
    ] as const) {
      c.beginPath();
      c.arc(cx, cy, 38, 0, 7);
      c.fill();
    }
    c.fillStyle = '#58b05a';
    c.fillRect(-900, 430, 3000, 900);
    c.fillStyle = '#e8d3a0';
    c.fillRect(520, 210, 260, 220);
    c.fillStyle = '#c2453a';
    c.beginPath();
    c.moveTo(480, 214);
    c.lineTo(650, 90);
    c.lineTo(820, 214);
    c.fill();
    c.fillStyle = '#5a2f1e';
    c.fillRect(560, 300, 80, 130);
  }
  floor(430);
  block(x, 430, { size: 104 });
}

export default defineWord({
  name: 'Iris wipe',
  summary: 'A circle closes, then opens again',
  meaning:
    'A screen transition where black closes in as a shrinking circle around the character, then opens on the next place. It feels playful, like an old cartoon or a platform game.',
  ask: 'Use an iris wipe as the screen transition: shrink a circle centered on the player to nothing in about 0.6 seconds, switch scenes while black, then open it around the player again.',
  right: ['The circle is centered on the character', 'The scene changes while the screen is black'],
  wrong: [
    'The next place appears with a sudden jump',
    'The whole screen darkens evenly (that is a fade to black)',
    'The circle closes on an empty spot',
  ],
  searches:
    'screen transition circle closing cartoon ending looney tunes mario level change scene change wipe loading that is all folks black hole shrinking',
  confusedWith: ['fade-to-black', 'vignette', 'portal'],
  order: 80,
  picture: {
    kind: 'motion',
    background: '#7ccbe8',
    loop,
    still: 1.25,
    frames: [0.5, 1.12, 1.4, 2.12, 3.2],
    draw(pen, time, on) {
      const { c, ease, mix } = pen;
      const indoors = time >= cut + 0.15 && time < loop - 0.02;
      const x = indoors ? 330 : mix(250, 470, ease(time / 0.9));
      place(pen, indoors, x);
      if (!on) return;
      // The last one goes back to the start, so the loop never jumps
      const again = Math.min(ease(time / 0.45), 1 - ease((time - 3.35) / 0.55));
      const size =
        again < 1
          ? 720 * again
          : time < cut + 0.15
            ? mix(720, 0, ease((time - shuts) / (cut - shuts)))
            : mix(0, 720, ease((time - cut - 0.3) / (opened - cut)));
      if (size > 700) return;
      c.fillStyle = '#0b0910';
      c.beginPath();
      c.rect(-900, -900, 3000, 3000);
      if (size > 1) c.arc(x, 376, size, 0, Math.PI * 2, true);
      c.fill('evenodd');
    },
  },
});
