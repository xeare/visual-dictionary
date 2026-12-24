import { defineWord } from '../../dictionary/word';
import type { Pen } from '../../pictures/picture';

const [loop, starts, dark, back, clear] = [4, 0.6, 1.5, 1.9, 2.8];

/** A tent by a tree, in the evening or the next morning. */
function camp({ c, floor, block }: Pen, morning: boolean, time: number) {
  c.fillStyle = morning ? '#ffd9a0' : '#e06a3a';
  c.fillRect(-900, -900, 3000, 3000);
  c.fillStyle = morning ? '#fff6d8' : '#ffd25a';
  c.beginPath();
  c.arc(morning ? 150 : 620, morning ? 150 : 330, 62, 0, 7);
  c.fill();
  c.fillStyle = morning ? '#8fc0a0' : '#7a3450';
  c.beginPath();
  c.moveTo(-900, 420);
  for (let x = -900; x < 2100; x += 60) c.lineTo(x, 350 + 44 * Math.sin(x * 0.011));
  c.lineTo(2100, 900);
  c.lineTo(-900, 900);
  c.fill();
  c.fillStyle = morning ? '#5aa060' : '#4a2440';
  c.fillRect(-900, 420, 3000, 900);
  floor(440);
  c.fillStyle = morning ? '#e0563f' : '#a03a3a';
  c.beginPath();
  c.moveTo(150, 440);
  c.lineTo(290, 220);
  c.lineTo(430, 440);
  c.fill();
  c.fillStyle = '#17130f';
  c.beginPath();
  c.moveTo(240, 440);
  c.lineTo(290, 300);
  c.lineTo(340, 440);
  c.fill();
  if (morning) block(520, 440, { size: 92, stretch: 1 + 0.06 * Math.sin(time * 5) });
  else {
    // Dozing by the fire
    block(520, 440, { size: 92, stretch: 0.86, eyes: false });
    c.fillStyle = '#17130f';
    c.fillRect(520, 388, 14, 5);
    c.fillRect(541, 388, 14, 5);
  }
}

export default defineWord({
  name: 'Fade to black',
  summary: 'The picture dims away, then returns',
  meaning:
    'The whole screen darkens evenly to black, holds for a moment, and brightens on the next scene. It tells people that time has passed or a chapter has ended.',
  ask: 'Fade to black between scenes: darken the whole screen evenly over about 0.8 seconds, change the scene while it is fully black, hold briefly, then fade in over 0.8 seconds.',
  right: ['Everything darkens together', 'The change happens while fully black'],
  wrong: [
    'The next scene appears with a sudden jump',
    'A shrinking circle (that is an iris wipe)',
    'Black screens so long that people think it crashed',
  ],
  searches:
    'screen transition fade out fade in scene change time passes next day sleep ending cut jarring dissolve loading dim crossfade',
  confusedWith: ['iris-wipe', 'dissolve', 'eye-adaptation'],
  order: 82,
  picture: {
    kind: 'motion',
    background: '#e06a3a',
    loop,
    still: 1.12,
    frames: [0.45, 1.1, 1.75, 2.4, 3.3],
    draw(pen, time, on) {
      const { c, ease } = pen;
      camp(pen, time >= 1.7 && time < loop - 0.02, time);
      if (!on) return;
      // The last fade goes back to the start, so the loop never jumps
      const again = 1 - ease(time / 0.4) + ease((time - 3.4) / 0.5);
      const black = ease((time - starts) / (dark - starts)) - ease((time - back) / (clear - back)) + again;
      c.fillStyle = `rgba(6, 4, 10, ${black})`;
      c.fillRect(-900, -900, 3000, 3000);
    },
  },
});
