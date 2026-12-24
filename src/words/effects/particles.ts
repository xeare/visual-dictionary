import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Particles',
  summary: 'Lots of tiny bits fly out',
  meaning: 'A burst of many small pieces: dust, sparks, debris. Each one flies, slows and fades on its own.',
  ask: 'Add a particle burst: many small pieces with varied size and speed that fly out, slow down and fade.',
  right: ['Many small pieces, varied size and speed', 'They slow down and fade'],
  wrong: ['One solid shape', 'All pieces moving the same way'],
  searches: 'dust sparks debris burst explosion bits confetti splash smoke magic spray',
  confusedWith: ['trail', 'shockwave', 'fireflies', 'embers', 'hit-spark', 'confetti'],
  order: 20,
  picture: {
    kind: 'motion',
    background: '#8a4b1f',
    loop: 1.3,
    still: 0.72,
    frames: [0.45, 0.6, 0.72, 0.9, 1.15],
    draw({ c, block, floor, drop }, time, on) {
      floor(430);
      const [x, y, stretch] = drop(time);
      const since = time - 0.55;
      const tints = ['#ffe9b8', '#ffc93c', '#ffffff', '#f0a35c'];
      for (let i = 0; on && since > 0 && i < 30; i++) {
        const way = (Math.PI * (i + 0.5)) / 30;
        const thrown = ((210 + ((i * 97) % 190)) * (1 - Math.exp(-4.5 * since))) / 2.2;
        const half = (7 + ((i * 53) % 15)) * (1 - since / 0.75);
        if (half <= 0) continue;
        const top = 425 - Math.sin(way) * thrown * 1.7 + since * since * 160;
        c.fillStyle = tints[i % 4]!;
        c.fillRect(
          380 + Math.cos(way) * (50 + thrown * 2) - half,
          Math.min(top, 428) - half,
          half * 2,
          half * 2,
        );
      }
      block(x, y, { size: 100, stretch });
    },
  },
});
