import { defineWord } from '../../dictionary/word';
import { rect, line } from '../../pictures/sketch';

export default defineWord({
  name: 'Bounce pad',
  summary: 'Launches you high into the air',
  meaning:
    'A pad that throws you far higher than you can jump. It squashes under you, then springs back, and always sends you to the same height.',
  ask: 'Add a bounce pad: on landing it squashes for about 80 ms, then launches the player to a fixed height, about three jumps high, however fast they fell onto it.',
  right: ['The pad squashes, then springs back', 'The same height every time'],
  wrong: [
    'A normal landing with no launch',
    'Launched before the pad has reacted',
    'A different height each time',
  ],
  searches: 'spring trampoline jump pad launch pad boing mushroom bouncy high jump sonic spring propel',
  confusedWith: ['bounce', 'double-jump', 'wind-zone'],
  order: 40,
  picture: {
    kind: 'motion',
    background: '#ef7fa6',
    loop: 2.6,
    still: 0.95,
    frames: [0.2, 0.5, 0.66, 0.95, 1.35],
    draw({ c, block }, time, on) {
      const [base, hits] = [450, 0.55];
      rect(c, -900, base, 3000, 900, '#7d2c55');
      const since = time - hits;
      const squash =
        on && since > 0
          ? since < 0.08
            ? since / 0.08
            : Math.exp(-(since - 0.08) * 7) * Math.cos((since - 0.08) * 26)
          : 0;
      const top = base - 62 + squash * 34;
      for (let i = 0; i < 4; i++)
        line(
          c,
          [
            [330 + (i % 2) * 100, base - (i * (base - top - 14)) / 4],
            [430 - (i % 2) * 100, base - ((i + 1) * (base - top - 14)) / 4],
          ],
          10,
          '#ffe0ec',
        );
      rect(c, 306, top - 4, 148, 24, on ? '#3fd6c0' : '#c49aad', 12);
      const height = (t: number) => (t < 0.08 ? top : 388 - 1500 * (t - 0.08) + 1700 * (t - 0.08) ** 2);
      let y = 388 - 260 * (1 - (time / hits) ** 2);
      if (since > 0) y = on ? Math.min(height(since), top) : top;
      if (on && since > 0.08 && since < 0.5)
        for (let i = 1; i < 6; i++) {
          const past = since - i * 0.045;
          if (past > 0.08) block(380, height(past), { size: 76, alpha: 0.18 });
        }
      block(380, y, {
        size: 76,
        stretch: on ? 1 - squash * 0.35 + (since > 0.08 && since < 0.4 ? 0.3 : 0) : 1,
      });
    },
  },
});
