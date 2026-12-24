import { defineWord } from '../../dictionary/word';
import { enemyRed, disc, shape, write, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Off-screen indicator',
  summary: 'Edge arrows point at hidden things',
  meaning:
    'Small arrows along the edge of the screen point at enemies or friends you cannot see. As soon as one comes into view, its arrow disappears.',
  ask: 'Add off-screen indicators: for each important thing outside the view, pin an arrow with its icon to the screen edge along the line toward it, larger when closer, and hide it once visible.',
  right: ['Each arrow slides along the edge as things move', 'It is gone once the thing is on screen'],
  wrong: ['Arrows for things already visible', 'A ring of twenty arrows'],
  searches:
    'enemy arrows edge of screen where are they coming from offscreen teammate pointer threat direction radar bullet',
  confusedWith: ['objective-marker', 'damage-direction-indicator', 'compass-bar'],
  order: 73,
  picture: {
    kind: 'motion',
    background: '#35664a',
    loop: 5,
    still: 1.3,
    frames: [0.3, 1.3, 2.3, 3.3, 4.4],
    draw(pen, time, on) {
      const { c } = pen;
      drawTiles(pen);
      const a = (time / 5) * Math.PI * 2;
      const foes: Point[] = [
        [380 + Math.cos(a) * 640, 260 + Math.sin(a) * 480],
        [380 + Math.cos(a * -1 + 4.2) * 720, 260 + Math.sin(a * -1 + 4.2) * 420],
        [380 + 330 * Math.cos(a + 4), 260 - 560 * Math.sin(a + 4)],
      ];
      const frame = { left: 40, right: 720, top: 34, bottom: 486 };
      c.save();
      c.beginPath();
      c.rect(frame.left, frame.top, 680, 452);
      c.clip();
      for (const [x, y] of foes)
        drawFromAbove(pen, x, y, Math.atan2(260 - y, 380 - x), { size: 42, color: enemyRed });
      drawFromAbove(pen, 380, 260, a + 1, { size: 42 });
      c.restore();
      c.strokeStyle = '#ffffffb0';
      c.lineWidth = 6;
      c.strokeRect(frame.left, frame.top, 680, 452);
      if (on)
        for (const [x, y] of foes) {
          if (x > frame.left - 20 && x < frame.right + 20 && y > frame.top - 20 && y < frame.bottom + 20)
            continue;
          const [dx, dy] = [x - 380, y - 260];
          const part = Math.min(280 / Math.abs(dx), 168 / Math.abs(dy));
          c.save();
          c.translate(380 + dx * part, 260 + dy * part);
          c.rotate(Math.atan2(dy, dx));
          shape(
            c,
            [
              [60, 0],
              [16, -36],
              [16, 36],
            ],
            '#17130f',
          );
          disc(c, 0, 0, 39, '#17130f');
          shape(
            c,
            [
              [50, 0],
              [20, -25],
              [20, 25],
            ],
            '#ff5a45',
          );
          disc(c, 0, 0, 31, '#ff5a45');
          c.restore();
          write(c, '!', 380 + dx * part, 262 + dy * part, 44);
        }
    },
  },
});
