import { defineWord } from '../../dictionary/word';
import type { Pen } from '../../pictures/picture';

/** A delivery van, drawn from its middle at road height. */
function van({ c }: Pen, x: number, road: number, alpha: number) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, road);
  c.scale(1.3, 1.3);
  const shape = (color: string, points: [number, number][]) => {
    c.fillStyle = color;
    c.beginPath();
    for (const point of points) c.lineTo(...point);
    c.fill();
  };
  shape('#f7f1e3', [
    [-120, -34],
    [-120, -178],
    [48, -178],
    [104, -112],
    [128, -100],
    [128, -34],
  ]);
  shape('#d5392c', [
    [-120, -34],
    [-120, -76],
    [128, -76],
    [128, -34],
  ]);
  shape('#1d2a38', [
    [34, -160],
    [44, -160],
    [84, -112],
    [34, -112],
  ]);
  shape('#d5392c', [
    [-92, -154],
    [-6, -154],
    [-6, -104],
    [-92, -104],
  ]);
  for (const wheel of [-68, 74]) {
    c.fillStyle = '#16181d';
    c.beginPath();
    c.arc(wheel, -30, 31, 0, 7);
    c.fill();
    c.fillStyle = '#b9c0c6';
    c.beginPath();
    c.arc(wheel, -30, 13, 0, 7);
    c.fill();
  }
  c.restore();
}

export default defineWord({
  name: 'Ghosting',
  summary: 'Faint copies trail moving things',
  meaning:
    'A flaw: see-through copies of a moving thing lag behind it, because the picture still holds leftovers from earlier frames. It vanishes when everything stops. "With" shows the problem.',
  ask: 'Fix the ghosting: moving things leave faint copies behind. Make the smoothing between frames throw away old pixels that no longer match, and do not blur the picture to hide it.',
  right: ['Moving things have clean edges', 'The background is clean right behind them'],
  wrong: [
    'See-through copies behind a moving character',
    'A smooth smear on fast things only (that is motion blur)',
  ],
  searches:
    'ghost trail double image smearing behind character taa upscaling dlss artifact afterimage monitor smeary faint copies lag',
  confusedWith: [
    'motion-blur',
    'trail',
    'anti-aliasing',
    'double-exposure',
    'rubber-banding',
    'screen-tearing',
  ],
  order: 72,
  picture: {
    kind: 'motion',
    background: '#2f8f83',
    loop: 3.4,
    still: 1.15,
    frames: [0.1, 0.8, 1.15, 1.5, 2.4],
    draw(pen, time, on) {
      const { c, clamp } = pen;
      const road = 430;
      c.fillStyle = '#256f68';
      for (let x = 20; x < 760; x += 150) c.fillRect(x, 60, 90, 130);
      c.fillStyle = '#1d5751';
      c.fillRect(-900, 330, 3000, 14);
      for (let x = -880; x < 1700; x += 46) c.fillRect(x, 250, 14, 180);
      c.fillStyle = '#3a4048';
      c.fillRect(-900, road, 3000, 900);
      c.fillStyle = '#d9d4c0';
      for (let x = -860; x < 1700; x += 150) c.fillRect(x, road + 42, 80, 9);

      // Waits, drives across, stops, and fades back to where it began.
      const at = (t: number) => {
        const go = clamp((t - 0.3) / 1.3);
        return 178 + 400 * (go * go * (3 - 2 * go));
      };
      for (let i = 4; on && i > 0; i--) {
        const x = at(time - i * 0.17);
        if (at(time) - x > 4) van(pen, x, road, 0.72 * 0.72 ** i);
      }
      const start = clamp((time - 2.6) / 0.8);
      van(pen, at(time), road, 1 - start);
      if (start) van(pen, at(0), road, start);
    },
  },
});
