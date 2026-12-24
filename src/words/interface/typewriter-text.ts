import { defineWord } from '../../dictionary/word';

const [loop, starts, perLetter] = [4.4, 0.4, 0.045];
const lines = ['Welcome, traveler!', 'The old bridge is out,', 'so mind the river.'];

export default defineWord({
  name: 'Typewriter text',
  summary: 'Words appear letter by letter',
  meaning:
    'Dialogue is written out one letter at a time, as if the character were speaking. The speed sets the mood, and short stops at commas and periods make it sound natural.',
  ask: 'Reveal dialogue with typewriter text: about 30 letters per second, a short pause at commas and periods, and one button press to show the whole line at once. Break lines before typing starts.',
  right: ['Letters arrive one after another', 'Finished words never jump to the next line'],
  wrong: ['The whole block of text pops in at once', 'No way to skip it', 'So slow that people wait to read'],
  searches:
    'dialogue box letter by letter talking rpg text scroll undertale animal crossing visual novel speech bubble typing out words reveal',
  confusedWith: ['staggered-timing', 'on-twos', 'dialogue-box'],
  order: 90,
  picture: {
    kind: 'motion',
    background: '#6b8f3c',
    loop,
    still: 1.7,
    frames: [0.3, 0.9, 1.6, 2.4, 3.7],
    draw(pen, time, on) {
      const { c, block } = pen;
      c.fillStyle = '#567530';
      c.fillRect(-900, 270, 3000, 900);
      const shown = on ? Math.max(0, Math.floor((time - starts) / perLetter)) : time > starts ? 999 : 0;
      const total = lines.join('').length;
      const talking = time > starts && shown < total;
      const hop = talking ? Math.abs(Math.sin(time * 13)) * 9 : 0;
      block(180, 270 - hop, { size: 150, color: '#e98ab4' });
      block(590, 270, { size: 104 });
      c.fillStyle = '#fff8e6';
      c.strokeStyle = '#3a2a1c';
      c.lineWidth = 12;
      c.beginPath();
      c.roundRect(36, 292, 688, 204, 26);
      c.fill();
      c.stroke();
      c.fillStyle = '#2a1d12';
      c.font = '800 46px "Figtree Variable", system-ui, sans-serif';
      let left = shown;
      let end: [number, number] = [72, 352];
      for (const [i, line] of lines.entries()) {
        const part = line.slice(0, Math.max(0, left));
        const y = 352 + i * 56;
        c.fillText(part, 72, y);
        if (left > 0) end = [72 + c.measureText(part).width, y];
        left -= line.length;
      }
      if (talking && on) c.fillRect(end[0] + 6, end[1] - 34, 16, 42);
      if (shown >= total && Math.sin(time * 6) > -0.3) {
        c.fillStyle = '#c2453a';
        c.beginPath();
        c.moveTo(664, 452);
        c.lineTo(700, 452);
        c.lineTo(682, 478);
        c.fill();
      }
    },
  },
});
