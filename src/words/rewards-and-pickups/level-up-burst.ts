import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, disc, write } from '../../pictures/sketch';

export default defineWord({
  name: 'Level-up burst',
  summary: 'Rings, rays and a big fanfare',
  meaning:
    'The moment you gain a level, light shoots up around you, a ring races outward and big words appear. It tells everyone nearby that something good just happened.',
  ask: 'Add a level-up burst: a column of light around the character, a ring expanding along the ground, rising sparks and a short LEVEL UP text, all over in about 1.5 seconds.',
  right: ['It can be noticed from across the screen', 'It is over quickly'],
  wrong: ['Only a number changes in the corner', 'It hides enemies in the middle of a fight'],
  searches:
    'ding level up effect experience gained glow pillar celebration wow rpg power up achievement rank up',
  confusedWith: ['aura', 'charge-up', 'confetti', 'toast-notification'],
  order: 80,
  picture: {
    kind: 'motion',
    background: '#274a42',
    loop: 3,
    still: 0.85,
    frames: [0.25, 0.55, 0.85, 1.3, 2.4],
    draw({ c, block, floor, ease, clamp }, time, on) {
      const ground = 430;
      floor(ground);
      const since = time - 0.4;
      const live = on && since > 0;
      const fade = live ? clamp(1 - (since - 0.9) / 0.5) : 0;
      if (live) {
        const rise = ease(since / 0.18);
        for (const [w, a] of [
          [230, 0.22],
          [160, 0.32],
          [84, 0.5],
        ] as const) {
          const light = c.createLinearGradient(0, ground, 0, ground - 460 * rise);
          light.addColorStop(0, `rgba(255, 226, 110, ${a * fade})`);
          light.addColorStop(1, 'rgba(255, 226, 110, 0)');
          c.fillStyle = light;
          c.fillRect(380 - w / 2, ground - 460 * rise, w, 460 * rise);
        }
        const reach = 420 * (1 - Math.exp(-since * 3.4));
        c.globalAlpha = clamp(1 - since / 0.95);
        c.strokeStyle = '#fff3b0';
        c.lineWidth = 16 * clamp(1.1 - since);
        c.beginPath();
        c.ellipse(380, ground, reach, reach * 0.2, 0, 0, 7);
        c.stroke();
        c.globalAlpha = fade;
        for (let i = 0; i < 18; i++) {
          const t = (since * (0.7 + scatter(i) * 0.6) + scatter(i + 4)) % 1;
          disc(c, 270 + scatter(i + 9) * 220, ground - t * 360, 8 * (1 - t) + 2, '#fff6c8');
        }
        c.globalAlpha = 1;
      }
      const jump = live ? Math.sin(clamp(since / 0.5) * Math.PI) * 60 : 0;
      block(380, ground - jump, {
        size: 100,
        stretch: live ? 1 + 0.15 * Math.sin(clamp(since / 0.5) * Math.PI) : 1,
      });
      if (live && fade > 0) {
        c.save();
        c.globalAlpha = fade;
        c.translate(380, 130);
        const pop = 1 + 0.6 * Math.exp(-since * 9);
        c.scale(pop, pop);
        write(c, 'LEVEL UP', 0, 0, 84, '#ffe45c', { edge: true });
        c.restore();
      }
      rect(c, 40, 30, 92, 56, '#12261f', 14);
      write(c, `Lv ${since > 0 ? 8 : 7}`, 86, 59, 32);
    },
  },
});
