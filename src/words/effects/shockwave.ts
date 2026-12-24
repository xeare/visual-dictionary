import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Shockwave',
  summary: 'A ring bursts outward',
  meaning:
    'A ring expands fast from the impact point, then thins out and fades. It makes a hit feel like it pushed the air.',
  ask: 'Add a shockwave: a ring that bursts outward from the impact, fast at first, thinning and fading as it grows.',
  right: ['Starts fast, then slows', 'Ring thins as it grows'],
  wrong: ['A ring growing at a steady speed', 'A filled circle'],
  searches: 'ring blast wave ripple explosion slam ground pound impact circle pulse',
  confusedWith: [
    'particles',
    'slash-arc',
    'parry-flash',
    'dust-puff',
    'magic-circle',
    'collision-knockback',
    'splash-damage',
  ],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#24576e',
    loop: 1.3,
    still: 0.66,
    frames: [0.45, 0.6, 0.68, 0.8, 1.05],
    draw({ c, block, floor, drop }, time, on) {
      floor(410);
      const [x, y, stretch] = drop(time, 230);
      for (const delay of [0, 0.12]) {
        const age = time - 0.55 - delay;
        if (!on || age <= 0 || age >= 0.75) continue;
        const reach = 60 + 330 * (1 - Math.exp(-4.5 * age));
        c.strokeStyle = `rgba(255, 255, 255, ${0.95 * (1 - age / 0.75)})`;
        c.lineWidth = Math.max(1, 34 * (1 - age / 0.75));
        c.beginPath();
        c.ellipse(380, 424, reach, reach * 0.3, 0, 0, 7);
        c.stroke();
      }
      block(x, y - 6, { size: 100, stretch });
    },
  },
});
