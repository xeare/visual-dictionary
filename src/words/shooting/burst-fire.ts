import { defineWord } from '../../dictionary/word';
import { drawGunner } from '../../pictures/gunner';
import { rect, disc } from '../../pictures/sketch';
import { drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Burst fire',
  summary: 'Three quick shots, then a pause',
  meaning:
    'One pull of the trigger fires a short, quick group of shots, usually three, followed by a pause. It has a rhythm of its own, between single shots and a steady stream.',
  ask: 'Add burst fire: one press fires 3 shots about 70 ms apart, then a pause of about 0.4 seconds before the next burst. Finish the burst even if the button is released.',
  right: ['Groups of three with a clear gap', 'The rhythm is the same every time'],
  wrong: ['Evenly spaced single shots', 'A stream that never pauses (that is automatic fire)'],
  searches: 'three round burst battle rifle m16 triple shot trigger rhythm pew pew pew semi auto volley',
  confusedWith: ['bullet-spread', 'recoil', 'bullet-tracer', 'overheat'],
  order: 54,
  picture: {
    kind: 'motion',
    background: '#4b5f3a',
    loop: 3,
    still: 0.75,
    frames: [0.3, 0.62, 0.75, 1.1, 1.55],
    draw(pen, time, on) {
      const { c, clamp } = pen;
      drawTiles(pen);
      const shots = on
        ? [0.3, 0.42, 0.54, 1.2, 1.32, 1.44, 2.1, 2.22, 2.34]
        : [0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7];
      for (const shot of shots) {
        const since = time - shot;
        if (since < 0) continue;
        const x = 230 + since * 620;
        rect(c, x, 202, 46, 16, '#ffe98a', 8);
        rect(c, x - 44, 206, 44, 8, '#ffe98a60', 4);
      }
      const last = shots.filter((shot) => shot <= time).at(-1) ?? -9;
      drawGunner(pen, 120, 210, 0, { size: 46, kick: clamp(1 - (time - last) / 0.1) });
      // The rhythm, as marks on a line of time
      rect(c, 60, 410, 640, 8, '#ffffff50', 4);
      for (const shot of shots)
        rect(c, 60 + (shot / 3) * 640 - 7, 376, 14, 76, shot <= time ? '#ffe98a' : '#ffffff70', 7);
      disc(c, 60 + (time / 3) * 640, 414, 14, '#fff');
    },
  },
});
