import { defineWord } from '../../dictionary/word';
import { rect, disc } from '../../pictures/sketch';

export default defineWord({
  name: 'Swinging blade',
  summary: 'Pendulum axe sweeps the path',
  meaning:
    'A blade on a long arm that swings back and forth across the path like a clock pendulum: fastest at the bottom, stopping for an instant at each end.',
  ask: 'Add a swinging blade: move it like a pendulum, slowest at the ends and fastest at the bottom, on a steady rhythm of about 2 seconds, leaving a clear moment to walk past.',
  right: ['It hangs for an instant at each end', 'The rhythm never changes'],
  wrong: ['The same speed all the way across', 'A gap too short to pass'],
  searches:
    "pendulum axe trap swinging scythe dungeon corridor hazard sen's fortress guillotine back and forth timing",
  confusedWith: ['crusher', 'rotating-laser', 'arcs'],
  order: 100,
  picture: {
    kind: 'motion',
    background: '#3d4a5c',
    loop: 4,
    still: 0.5,
    frames: [0.3, 0.5, 0.8, 1, 3.05],
    draw({ c, block, mix, clamp }, time, on) {
      rect(c, -900, 460, 3000, 900, '#1a222d');
      rect(c, -900, -900, 3000, 930, '#1a222d');
      const swing = (t: number) => Math.cos(t * Math.PI) * 0.95;
      const blade = (a: number, alpha: number) => {
        c.save();
        c.globalAlpha = alpha;
        c.translate(380, 30);
        c.rotate(a);
        rect(c, -7, 0, 14, 300, '#8a6a48', 5);
        c.fillStyle = '#e4edf3';
        c.beginPath();
        c.moveTo(-20, 270);
        c.quadraticCurveTo(-110, 300, -112, 330);
        c.quadraticCurveTo(0, 450, 112, 330);
        c.quadraticCurveTo(110, 300, 20, 270);
        c.fill();
        c.strokeStyle = '#a9bac6';
        c.lineWidth = 7;
        c.beginPath();
        c.moveTo(-104, 334);
        c.quadraticCurveTo(0, 438, 104, 334);
        c.stroke();
        c.restore();
      };
      if (on) for (let i = 1; i < 5; i++) blade(swing(time - i * 0.055), 0.13);
      blade(on ? swing(time) : 0, 1);
      disc(c, 380, 30, 20, '#8a6a48');
      const x = on
        ? time < 1.9
          ? mix(60, 150, clamp(time))
          : mix(150, 660, clamp((time - 2.55) / 1.1))
        : mix(60, 190, clamp(time));
      block(x, 460, { size: 72 });
    },
  },
});
