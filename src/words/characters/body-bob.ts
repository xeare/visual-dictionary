import { defineWord } from '../../dictionary/word';
import { drawFigure, walkingFeet } from '../../pictures/figure';

const loop = 2.4;
const stride = 88;
const scale = 1.45;

export default defineWord({
  name: 'Body bob',
  summary: 'Up and down with each step',
  meaning:
    'A walking body sinks a little as each foot lands and rises as it passes over the standing leg. Without that, the character seems to float along on a rail.',
  ask: 'Add body bob to the walk: hips lowest just after each foot lands, highest as the legs pass, once per step. The head moves less than the hips; do not glide level.',
  right: ['One dip per footstep', 'Knees bend as the body sinks'],
  wrong: [
    'The head travelling in a perfectly straight line',
    'The body bouncing out of time with the feet',
    'The camera shaking instead of the body',
  ],
  searches:
    'walk cycle bounce floating gliding hovering on rails up and down head bob bouncy steps weightless walking stiff',
  confusedWith: ['idle-breathing', 'foot-sliding', 'bounce'],
  order: 6,
  picture: {
    kind: 'motion',
    background: '#1c6ea4',
    loop,
    still: 0.36,
    frames: [0.08, 0.22, 0.38, 0.52, 0.68],
    draw(pen, time, on) {
      const { c, floor } = pen;
      const ground = 474;
      const travelled = (time / loop) * stride * 4;
      const rise = (at: number) => (on ? -Math.cos((at / stride - 0.13) * Math.PI * 2) * 12 : 0);
      floor(ground);
      const middle = 370;
      c.fillStyle = '#fff4';
      for (let i = -12; i < 26; i++) c.fillRect(middle + (i * 44 - (travelled % 44)) * scale, ground, 6, 20);
      // The path of the head
      const pathAt = (dx: number) => ground + (-109 - rise(travelled + dx / scale) - 118 - 52) * scale;
      c.lineCap = 'round';
      c.lineWidth = 12;
      for (const [from, to, color] of [
        [-420, 0, '#fff'],
        [0, 420, '#ffffff55'],
      ] as const) {
        c.strokeStyle = color;
        c.beginPath();
        for (let dx = from; dx <= to; dx += 5) c.lineTo(middle + dx, pathAt(dx));
        c.stroke();
      }
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(middle, pathAt(0), 15, 0, 7);
      c.fill();
      c.translate(middle, ground);
      c.scale(scale, scale);
      const feet = walkingFeet(travelled, stride).map(({ x, lift }) => [x - travelled, -10 - lift * 30]) as [
        [number, number],
        [number, number],
      ];
      const swing = Math.cos((travelled / stride) * Math.PI);
      const hip: [number, number] = [0, -109 - rise(travelled)];
      drawFigure(pen, {
        hip,
        feet,
        lean: 0.05,
        hands: [
          [-swing * 46 + 8, hip[1] + 4],
          [swing * 46 + 8, hip[1] + 4],
        ],
      });
    },
  },
});
