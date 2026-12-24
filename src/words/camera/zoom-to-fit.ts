import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, shape } from '../../pictures/sketch';

export default defineWord({
  name: 'Zoom to fit',
  summary: 'Pulls back to keep everyone visible',
  meaning:
    'The camera moves and zooms by itself so all players stay on screen: close when they fight, wide when they run apart.',
  ask: 'Add zoom to fit: center the camera between all players, zoom out smoothly to keep them inside with a 15 percent margin, limit the zoom, and zoom in slower than out.',
  right: ['Nobody ever leaves the screen', 'It zooms gently, without pumping'],
  wrong: ['Players running off the edge', 'Zoomed out so far that everyone is a dot'],
  searches:
    'smash bros camera multiple targets keep both players on screen dynamic zoom group framing party game widen',
  confusedWith: ['split-screen', 'follow-camera', 'crash-zoom'],
  order: 122,
  picture: {
    kind: 'motion',
    background: '#f0b46c',
    loop: 4,
    still: 2,
    frames: [0.2, 0.9, 1.5, 2, 3.7],
    draw({ c, block }, time, on) {
      const apart = 110 + 560 * (0.5 - 0.5 * Math.cos((time / 4) * Math.PI * 2));
      const zoom = on ? Math.min(1.25, 620 / (apart * 2 + 190)) : 1.25;
      c.save();
      c.translate(380, 420);
      c.scale(zoom, zoom);
      for (let i = -7; i < 8; i++)
        shape(
          c,
          [
            [i * 220 - 170, 10],
            [i * 220, -190 - scatter(i + 9) * 130],
            [i * 220 + 170, 10],
          ],
          '#dd9550',
        );
      rect(c, -2000, 0, 4000, 1500, '#8a4b2c');
      for (const [px, py, w] of [
        [-430, -150, 190],
        [240, -150, 190],
        [-95, -260, 190],
      ] as const)
        rect(c, px, py, w, 26, '#6b3620', 8);
      for (let i = -9; i < 10; i++) rect(c, i * 130, 24, 60, 16, '#a4633c', 8);
      const hopping = Math.abs(Math.sin(time * 5)) * 26;
      block(-apart, -hopping, { size: 84 });
      c.save();
      c.translate(apart, -26 + hopping);
      c.scale(-1, 1);
      block(0, 0, { size: 84, color: '#63b4ff' });
      c.restore();
      c.restore();
    },
  },
});
