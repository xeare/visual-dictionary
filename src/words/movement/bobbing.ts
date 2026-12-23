import { defineWord } from '../../dictionary/word';

const loop = 2.4;
const [ground, middle, reach] = [452, 262, 52];

export default defineWord({
  name: 'Bobbing',
  summary: 'Floats gently up and down',
  meaning:
    'Something hangs in the air and drifts softly up and down on the spot, never touching anything. In games it says: this is special, pick me up.',
  ask: 'Add bobbing: float the item up and down in a smooth sine wave, about 2 seconds per cycle, its shadow shrinking as it rises. Never let it touch or bounce off the ground.',
  right: ['Slows softly at the top and the bottom', 'The shadow shrinks as it rises'],
  wrong: [
    'Touching the floor and springing back (that is bounce)',
    'Growing and shrinking (that is pulse)',
    'Hanging dead still in the air',
  ],
  searches:
    'float floating hover hovering levitate pickup item potion coin up and down drifting idle gentle powerup sine wave static loot',
  confusedWith: ['bounce', 'pulse', 'easing'],
  order: 70,
  picture: {
    kind: 'motion',
    background: '#4a2f8a',
    loop,
    still: 0.6,
    frames: [0, 0.35, 0.6, 1.2, 1.8],
    draw({ c, floor }, time, on) {
      const heightAt = (moment: number) => (on ? Math.sin((moment / loop) * Math.PI * 2) * reach : 0);
      const x = 560;
      const up = heightAt(time);
      floor(ground);
      // Its height over the last moments, trailing off to the left
      c.strokeStyle = '#fff';
      c.lineWidth = 9;
      c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i <= 80; i++) c.lineTo(x - 92 - i * 5, middle + 20 - heightAt(time - i * 0.036));
      c.stroke();
      const size = 1 - up / 130;
      c.fillStyle = `rgb(0 0 0 / ${0.34 + size * 0.14})`;
      c.beginPath();
      c.ellipse(x, ground + 22, 74 * size, 15 * size, 0, 0, 7);
      c.fill();
      const bottle = (y: number, alpha: number) => {
        c.save();
        c.globalAlpha = alpha;
        c.translate(x, y);
        c.fillStyle = '#b9783f';
        c.beginPath();
        c.roundRect(-21, -126, 42, 36, 8);
        c.fill();
        const glass = () => {
          c.beginPath();
          c.moveTo(-24, -94);
          c.lineTo(-24, -52);
          c.bezierCurveTo(-96, -24, -88, 88, 0, 88);
          c.bezierCurveTo(88, 88, 96, -24, 24, -52);
          c.lineTo(24, -94);
          c.closePath();
        };
        glass();
        c.fillStyle = '#e6f4ff';
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = '#ff4f7b';
        c.fillRect(-100, -10, 200, 120);
        c.fillStyle = '#ff9db4';
        c.fillRect(-100, -10, 200, 12);
        for (const [bx, by, r] of [
          [-24, 30, 9],
          [18, 50, 12],
          [30, 16, 7],
        ] as const) {
          c.beginPath();
          c.arc(bx, by, r, 0, 7);
          c.fill();
        }
        c.restore();
        c.fillStyle = '#fff';
        c.beginPath();
        c.roundRect(-34, -100, 68, 16, 8);
        c.fill();
        c.beginPath();
        c.ellipse(-40, 6, 8, 25, 0.35, 0, 7);
        c.fill();
        c.restore();
      };
      if (on) for (const end of [reach, -reach]) bottle(middle - end, 0.2);
      bottle(middle - up, 1);
    },
  },
});
