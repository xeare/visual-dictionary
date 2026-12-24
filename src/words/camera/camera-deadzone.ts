import { defineWord } from '../../dictionary/word';
import { rect, shape, tree, type Point } from '../../pictures/sketch';

const ground = 420;
/** Hops on the spot, then a walk to the right. */
const playerAt = (t: number): Point =>
  t < 1.7
    ? [380 + Math.sin(t * 3.7) * 70, ground - Math.abs(Math.sin(t * 4.2)) * 110]
    : [380 + Math.max(0, t - 1.9) * 260, ground];

export default defineWord({
  name: 'Camera deadzone',
  summary: "Small moves don't move the view",
  meaning:
    'An invisible box in the middle of the screen. While the player moves inside it, the camera stays still; it follows only when they push against the edge. Small hops no longer shake the view.',
  ask: 'Add a camera deadzone: a box about a quarter of the screen wide and tall in which the player moves freely, scrolling only when they push its edge. Ease the start and stop.',
  right: [
    'Hopping on the spot leaves the view still',
    'The view moves only when the player reaches the edge',
  ],
  wrong: ['The whole world bobbing with every jump', 'The player reaching the edge of the screen'],
  searches:
    'dead zone camera box window shaky view moves too much motion sickness jumping bobs scroll threshold platformer',
  confusedWith: ['follow-camera', 'camera-look-ahead', 'room-by-room-camera'],
  order: 52,
  picture: {
    kind: 'motion',
    background: '#b4d7a8',
    loop: 5,
    still: 1.2,
    frames: [0.4, 0.75, 1.4, 2.6, 3.6],
    draw({ c, block }, time, on) {
      const [x, y] = playerAt(time);
      const half = 110;
      let [cx, cy] = [0, 0];
      if (on) for (let t = 0; t <= time; t += 0.02) cx = Math.max(cx, playerAt(t)[0] - 380 - half);
      else [cx, cy] = [x - 380, y - ground];
      c.save();
      c.translate(-cx, -cy);
      for (let i = -1; i < 9; i++)
        shape(
          c,
          [
            [i * 240 - 180 + cx * 0.4, 600],
            [i * 240 + cx * 0.4, 190],
            [i * 240 + 180 + cx * 0.4, 600],
          ],
          '#93c08a',
        );
      rect(c, -900, ground, 4000, 900, '#4d7d4c');
      for (let i = -1; i < 14; i++) tree(c, i * 210 + 60, ground, 190, '#5f9a58');
      for (let i = 0; i < 22; i++) rect(c, i * 130 - 200, ground + 26, 66, 16, '#6b9a63', 8);
      block(x, y, { size: 78 });
      c.restore();
      if (on) {
        rect(c, 380 - half - 40, 230, half * 2 + 80, 210, '#ffffff30');
        c.strokeStyle = '#fff';
        c.lineWidth = 6;
        c.setLineDash([18, 14]);
        c.strokeRect(380 - half - 40, 230, half * 2 + 80, 210);
        c.setLineDash([]);
      }
    },
  },
});
