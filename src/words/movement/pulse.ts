import { defineWord } from '../../dictionary/word';

const beat = 1.1;

export default defineWord({
  name: 'Pulse',
  summary: 'Swells and shrinks in a rhythm',
  meaning:
    'One thing grows a little and shrinks back, over and over, like a heartbeat, without leaving its place. It draws the eye: press this, or your last life is in danger.',
  ask: 'Add a pulse: scale the important element up about 10% and back in a steady rhythm, about one second per beat, from its center. Do not pulse several things at once.',
  right: ['A steady beat, always the same size range', 'Only the one important thing does it'],
  wrong: [
    'Moving up and down (that is bobbing)',
    'Everything on screen pulsing, so nothing stands out',
    'Harsh on and off flashing',
  ],
  searches:
    'throb throbbing heartbeat breathing beat low health heart button attention highlight grow shrink scale glow blinking call to action notification',
  confusedWith: ['bobbing', 'squash-and-stretch', 'emissive'],
  order: 72,
  picture: {
    kind: 'motion',
    background: '#5a1240',
    loop: beat * 2,
    still: 0.22,
    frames: [0, 0.12, 0.22, 0.45, 0.8],
    draw({ c, ease }, time, on) {
      const part = (time % beat) / beat;
      // Quick swell, slower release
      const swell = part < 0.2 ? ease(part / 0.2) : 1 - ease((part - 0.2) / 0.6);
      const heart = (x: number, size: number) => {
        c.beginPath();
        c.moveTo(x, 262 + size * 0.92);
        c.bezierCurveTo(
          x - size * 1.5,
          262 - size * 0.05,
          x - size * 0.85,
          262 - size * 1.15,
          x,
          262 - size * 0.42,
        );
        c.bezierCurveTo(
          x + size * 0.85,
          262 - size * 1.15,
          x + size * 1.5,
          262 - size * 0.05,
          x,
          262 + size * 0.92,
        );
        c.closePath();
      };
      const size = 98;
      for (const [i, x] of [112, 322, 588].entries()) {
        const beats = on && i === 2;
        if (beats) {
          // Rings leave the heart on every beat
          for (const delay of [0, 0.16]) {
            const out = part - 0.12 - delay;
            if (out < 0) continue;
            c.globalAlpha = Math.max(0, 0.75 - out * 1.1);
            c.strokeStyle = '#ff8fae';
            c.lineWidth = 9;
            heart(x, size * (1.3 + out * 0.95));
            c.stroke();
          }
          c.globalAlpha = 1;
        }
        const now = size * (beats ? 0.96 + swell * 0.42 : 1);
        heart(x, now);
        c.fillStyle = beats && swell > 0.02 ? `rgb(255 ${70 + swell * 40} ${100 + swell * 40})` : '#ff4664';
        c.fill();
        c.fillStyle = '#ffd3dc';
        c.beginPath();
        c.ellipse(x - now * 0.5, 262 - now * 0.36, now * 0.12, now * 0.2, 0.7, 0, 7);
        c.fill();
        if (beats) {
          // Faint: its resting size
          c.strokeStyle = '#fff9';
          c.lineWidth = 5;
          c.setLineDash([12, 12]);
          heart(x, size);
          c.stroke();
          c.setLineDash([]);
        }
      }
    },
  },
});
