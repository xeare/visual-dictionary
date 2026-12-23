import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Grass interaction',
  summary: 'Grass bends away from your feet',
  meaning:
    'Grass and plants push aside when something moves through them and slowly rise again, leaving a trail.',
  ask: 'Add grass interaction: bend blades away from anything walking through, flatten those underfoot, and let them rise again over a second or two.',
  right: ['Blades lean away from the body', 'A fading path is left behind'],
  wrong: ['Blades poking through the character', 'Grass snapping back at once'],
  searches:
    'walking through grass parting push aside trail footsteps plants react bend foliage clipping tall grass stealth',
  confusedWith: ['wind-sway', 'scattering'],
  order: 100,
  picture: {
    kind: 'motion',
    background: '#f0c987',
    loop: 5,
    still: 2.6,
    frames: [0.4, 1.4, 2.4, 3.2, 4.2],
    draw({ c, block }, time, on) {
      c.fillStyle = '#6d9444';
      c.fillRect(-900, 260, 3000, 900);
      const walker = -140 + time * 235;
      const rows = 8;
      for (let row = 0; row < rows; row++) {
        const foot = 285 + row * 34;
        const tall = 82 + row * 11;
        if (row === 5) block(walker, foot - Math.abs(Math.sin(time * 8)) * 8, { size: 128 });
        for (let i = -16; i < 92; i++) {
          const random = Math.abs(Math.sin(i * 91.7 + row * 47.3) * 9631.7) % 1;
          const x = -120 + i * 13.5 + random * 10;
          let bend = (random - 0.5) * 0.35;
          let press = 0;
          if (on) {
            // Pushed away in front, flattened under and behind, then slowly up again
            const near = Math.exp(-(((row - 5.2) / 2.1) ** 2));
            const gap = x - walker;
            const front = gap > 0 ? Math.exp(-((gap / 70) ** 2)) : 1;
            const since = gap > 0 ? 0 : -gap / 235;
            press = near * front * Math.exp(-since * 0.55);
            bend += press * (gap > 0 ? 1.3 : 1.75);
          }
          const reach = tall * (0.75 + random * 0.45) * (1 - 0.35 * press);
          c.strokeStyle = `hsl(${88 - press * 26} ${46 + press * 8}% ${25 + random * 9 + row * 1.7 + press * 34}%)`;
          c.lineWidth = 5;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(x, foot + 26);
          c.quadraticCurveTo(
            x,
            foot - reach * 0.4 * (1 - press * 0.6),
            x + Math.sin(bend) * reach,
            foot - Math.cos(bend) * reach,
          );
          c.stroke();
        }
      }
    },
  },
});
