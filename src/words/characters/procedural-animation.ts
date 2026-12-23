import { defineWord } from '../../dictionary/word';
import { joint } from '../../pictures/figure';

export default defineWord({
  name: 'Procedural animation',
  summary: 'Code moves it, nobody drew it',
  meaning:
    "Motion is worked out by rules while the game runs instead of being animated by hand. A spider's legs find their own footholds as it crawls over anything.",
  ask: 'Animate the legs procedurally: keep each foot planted until it is too far from its rest position, then step it to a new spot on the ground, alternating legs.',
  right: ['Feet stay planted, then step one after another', 'It adapts to any ground'],
  wrong: ['Legs frozen while the body glides', 'All legs stepping at the same moment'],
  searches:
    'spider legs crawling creature robot insect ik automatic code driven adapts terrain tentacles walking mech',
  confusedWith: [
    'foot-placement',
    'ragdoll',
    'follow-through',
    'active-ragdoll',
    'head-tracking',
    'directional-flinch',
  ],
  order: 40,
  picture: {
    kind: 'motion',
    background: '#c4543a',
    loop: 5,
    still: 2.2,
    frames: [0.6, 1.4, 2.2, 3.0, 3.8],
    draw({ c, limb }, time, on) {
      const ground = (x: number) => 420 - 46 * Math.sin(x / 92) - 26 * Math.sin(x / 47 + 1);
      c.fillStyle = '#4a1a12';
      c.beginPath();
      c.moveTo(-400, 1200);
      for (let x = -400; x <= 1200; x += 8) c.lineTo(x, ground(x));
      c.lineTo(1200, 1200);
      c.fill();
      const x = 90 + time * 122;
      const stride = 92;
      const legs = [-150, -80, 80, 150, -118, -42, 118, 42].map((rest, i) => {
        // Legs take turns: each has its own moment in the cycle
        const offset = [0, 0.5, 0.25, 0.75, 0.6, 0.1, 0.85, 0.35][i]!;
        const cycle = x / stride + offset;
        const step = Math.floor(cycle);
        const swing = Math.max(0, (cycle - step - 0.68) / 0.32);
        const smooth = swing * swing * (3 - 2 * swing);
        const foot = (step - offset + 0.5 + smooth) * stride + rest;
        return on
          ? {
              rest,
              foot: [foot, ground(foot) - Math.sin(swing * Math.PI) * 38] as [number, number],
              far: i > 3,
            }
          : { rest, foot: [x + rest, 412] as [number, number], far: i > 3 };
      });
      const y = on ? legs.reduce((sum, { foot }) => sum + ground(foot[0]), 0) / 8 - 112 : 412 - 112;
      for (const { rest, foot, far } of [...legs].sort((a, b) => +b.far - +a.far)) {
        const hip: [number, number] = [x + rest * 0.3, y + 6];
        const color = far ? '#7a5a10' : '#ffc93c';
        limb([hip, joint(hip, foot, 102, 118, rest < 0 ? -1 : 1), foot], far ? 9 : 13, color);
      }
      c.fillStyle = '#ffc93c';
      c.beginPath();
      c.ellipse(x, y, 74, 46, 0, 0, 7);
      c.fill();
      c.fillStyle = '#17130f';
      for (const dx of [26, 50]) {
        c.beginPath();
        c.ellipse(x + dx, y - 6, 6, 10, 0, 0, 7);
        c.fill();
      }
    },
  },
});
