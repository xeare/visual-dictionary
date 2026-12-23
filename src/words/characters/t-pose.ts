import { defineWord } from '../../dictionary/word';
import { drawFigure, walkingFeet } from '../../pictures/figure';

type Point = [number, number];

export default defineWord({
  name: 'T-pose',
  summary: 'Stuck with arms straight out',
  meaning:
    'The character stands or slides around stiffly with both arms straight out, because no animation is playing. It is the pose models are built in, never meant to be seen.',
  ask: 'Fix the T-pose: make sure an idle animation always plays by default, and that every animation is connected to this skeleton. The "with" picture shows the problem.',
  right: [
    'After the fix, there is always an idle, walk or other animation playing',
    'Arms hang or swing naturally',
  ],
  wrong: ['Arms straight out like a scarecrow', 'Gliding along with stiff legs'],
  searches:
    'arms out scarecrow stuck stiff no animation broken character bind pose a-pose airplane arms sliding frozen glitch meme cross',
  confusedWith: ['foot-sliding', 'animation-blending'],
  order: 130,
  picture: {
    kind: 'motion',
    background: '#8c3a3a',
    loop: 3,
    still: 1.45,
    frames: [0.4, 0.9, 1.45, 2, 2.5],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      const [ground, big] = [462, 1.5];
      const speed = 147;
      const x = 160 + time * speed;
      const fade = clamp(time / 0.15) * clamp((3 - time) / 0.2);
      floor(ground);
      for (let i = -3; i < 14; i++) {
        c.fillStyle = '#fff3';
        c.fillRect(i * 95, ground, 6, 24);
      }
      c.save();
      c.translate(x, ground);
      c.scale(big, big);
      c.globalAlpha = fade;
      c.fillStyle = '#0004';
      c.beginPath();
      c.ellipse(4, 3, 52, 8, 0, 0, 7);
      c.fill();
      if (on) {
        const hip: Point = [0, -130];
        drawFigure(
          pen,
          {
            hip,
            feet: [
              [10, -10],
              [-14, -10],
            ],
            hands: [
              [92, hip[1] - 74],
              [-92, hip[1] - 74],
            ],
          },
          fade,
        );
      } else {
        const travelled = (time * speed) / big;
        const stride = 74.8;
        const feet = walkingFeet(travelled, stride).map(({ x: at, lift }): Point => [
          at - travelled,
          -10 - lift * 30,
        ]) as [Point, Point];
        const swing = Math.sin((travelled / (stride * 2)) * Math.PI * 2);
        const hip: Point = [2, -120 + Math.abs(swing) * 4];
        drawFigure(
          pen,
          {
            hip,
            feet,
            lean: 0.06,
            hands: [
              [hip[0] - swing * 46 + 10, hip[1] - 4],
              [hip[0] + swing * 46 + 10, hip[1] - 4],
            ],
          },
          fade,
        );
      }
      c.restore();
    },
  },
});
