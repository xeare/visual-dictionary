import { defineWord } from '../../dictionary/word';

const [loop, danger, healed, ground] = [4, 0.7, 3.4, 440];

export default defineWord({
  name: 'Low-health warning',
  summary: 'Red edges pulse until you heal',
  meaning:
    'When health runs low, the edges of the screen glow red and beat slowly like a heart, and keep going until you heal. You notice the danger without looking at the bar.',
  ask: 'Add a low-health warning: below 25% health, pulse a soft red glow at the screen edges about once a second and blink the health bar, until the player heals. Keep the middle clear.',
  right: ['It keeps beating as long as health is low', 'The middle of the screen stays clear'],
  wrong: [
    'One quick red flash per hit (that is a damage flash)',
    'Red covering what you need to see',
    'Flashing fast, which is tiring and can trigger seizures',
  ],
  searches:
    'nearly dead red screen heartbeat danger critical blood edges pulsing damage vignette low hp call of duty about to die blinking bar',
  confusedWith: ['damage-flash', 'vignette', 'light-pulse', 'segmented-health-bar', 'enrage', 'stamina-ring'],
  order: 20,
  picture: {
    kind: 'motion',
    background: '#4f9a78',
    loop,
    still: 1.8,
    frames: [0.35, 1.8, 2.3, 2.8, 3.75],
    draw(pen, time, on) {
      const { c, block, floor, ease, mix } = pen;
      c.fillStyle = '#ffffff22';
      for (const [x, y, r] of [
        [120, 440, 150],
        [420, 470, 210],
        [700, 440, 130],
      ] as const) {
        c.beginPath();
        c.arc(x, y, r, Math.PI, 0);
        c.fill();
      }
      floor(ground);
      const heal = ease((time - healed) / 0.25);
      const low = time > danger && heal < 1;
      const level = time < danger ? 0.42 : mix(0.14, 0.42, heal);
      // Two beats that rise fast and fade slowly, one a second
      const beat = low ? Math.exp(-2.6 * ((time - danger) % 1)) * Math.min(1, ((time - danger) % 1) * 12) : 0;
      block(380, ground, { size: 120, stretch: low ? 0.94 + 0.03 * Math.sin(time * 8) : 1 });
      const falling = (time - danger + 0.35) / 0.35;
      if (falling > 0 && falling < 1.5) {
        const y = falling < 1 ? mix(-60, 300, falling * falling) : 300 - (falling - 1) * 90;
        c.fillStyle = '#5b5148';
        c.beginPath();
        c.arc(falling < 1 ? 380 : 380 + (falling - 1) * 260, y, 36, 0, 7);
        c.fill();
      }
      const potion = (time - healed + 0.4) / 0.4;
      if (potion > 0 && potion < 1) {
        c.fillStyle = '#ff5a7a';
        c.beginPath();
        c.arc(mix(620, 400, potion), 380, 26, 0, 7);
        c.fill();
        c.fillStyle = '#fff';
        c.fillRect(mix(620, 400, potion) - 8, 338, 16, 24);
      }
      if (on && low) {
        const shade = c.createRadialGradient(380, 260, 190, 380, 260, 470);
        shade.addColorStop(0, 'rgba(225, 10, 10, 0)');
        shade.addColorStop(1, `rgba(225, 10, 10, ${0.45 + 0.55 * beat})`);
        c.fillStyle = shade;
        c.fillRect(-900, -900, 3000, 3000);
      }
      c.fillStyle = '#17130f';
      c.beginPath();
      c.roundRect(108, 36, 300, 46, 14);
      c.fill();
      c.fillStyle = on && low && beat > 0.3 ? '#ffffff' : '#ff5a5a';
      c.fillRect(116, 44, 284 * level, 30);
    },
  },
});
