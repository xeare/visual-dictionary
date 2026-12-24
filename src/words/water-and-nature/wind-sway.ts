import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Wind sway',
  summary: 'Gusts roll through the grass',
  meaning:
    'Plants bend at the top and stay fixed at the root, and gusts travel across a field as visible waves instead of everything moving at once.',
  ask: 'Add wind sway: bend plants more toward the tip with roots fixed, and move gusts across the field as waves, with small random differences per plant.',
  right: ['Gusts visibly travel across the field', 'Roots never slide'],
  wrong: ['Everything swinging together in rhythm', 'Whole plants sliding sideways'],
  searches:
    'grass moving wind blowing trees foliage gust breeze swaying field static plants lifeless waves wheat vertex',
  confusedWith: ['follow-through', 'grass-interaction', 'falling-leaves', 'wind-zone'],
  order: 90,
  picture: {
    kind: 'motion',
    background: '#8cc7e0',
    loop: 4,
    still: 1.4,
    frames: [0.2, 0.9, 1.6, 2.3, 3],
    draw({ c }, time, on) {
      c.fillStyle = '#f7e6a4';
      c.beginPath();
      c.arc(610, 120, 52, 0, 7);
      c.fill();
      c.fillStyle = '#7fae5c';
      c.fillRect(-900, 330, 3000, 900);
      const wave = (x: number, offset: number) => {
        // A gust crosses the picture once per loop
        const phase = x / 900 - time / 4 + offset;
        const inGust = phase - Math.floor(phase);
        return Math.exp(-(((inGust - 0.5) * 5.2) ** 2));
      };
      for (let row = 0; row < 5; row++) {
        const foot = 372 + row * 52;
        const tall = 105 + row * 26;
        const spacing = 13 + row * 2;
        for (let i = -20; i < 120; i++) {
          const random = Math.abs(Math.sin(i * 127.1 + row * 311.7) * 43758.5) % 1;
          const x = -80 + i * spacing + random * 9;
          if (x < -300 || x > 1060) continue;
          const gust = on ? wave(x, row * 0.045) : 0;
          const bend =
            gust * 0.95 + (on ? 0.07 * Math.sin((time * Math.PI * 2 * 3) / 4 + random * 6) + 0.05 : 0);
          const reach = tall * (0.75 + random * 0.4);
          const tip: [number, number] = [x + Math.sin(bend) * reach, foot - Math.cos(bend) * reach];
          c.strokeStyle = `hsl(${74 + row * 7 - gust * 22} ${52 + gust * 22}% ${31 + random * 9 - row * 1.6 + gust * 27}%)`;
          c.lineWidth = 4 + row * 0.9;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(x, foot + 40);
          c.quadraticCurveTo(x, foot - reach * 0.5, ...tip);
          c.stroke();
        }
      }
    },
  },
});
