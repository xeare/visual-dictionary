import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';

const [loop, ground, bossX] = [4, 452, 520];
const core: [number, number] = [bossX - 84, 250];
const plate: [number, number] = [bossX - 150, 364];
/** When each shot is fired. The later ones aim for the glow, when there is one. */
const fired = [0.2, 0.75, 1.5, 2.05, 2.6];
const flight = 0.26;

export default defineWord({
  name: 'Weak point',
  summary: 'One glowing spot takes extra damage',
  meaning:
    'A tough enemy has one spot, usually glowing or a different color, where hits do far more. Everywhere else shots bounce off, so you aim instead of just firing.',
  ask: 'Give the boss a weak point: one glowing, clearly different spot that takes about 5 times the damage with a big burst. Hits elsewhere spark off the armor and barely count.',
  right: ['You see where to aim without being told', 'Hits there look much bigger than hits elsewhere'],
  wrong: [
    'The same reaction wherever you hit',
    'A hidden spot that only a guide would tell you about',
    'It glows but takes no extra damage',
  ],
  searches:
    'critical spot glowing eye boss where to shoot headshot bullet sponge crit core zelda orange orb exposed vulnerable aim here',
  confusedWith: ['boss-phase-change', 'armor-break', 'lock-on-reticle'],
  order: 68,
  picture: {
    kind: 'motion',
    background: '#4a3a6e',
    loop,
    still: 1.82,
    frames: [0.35, 0.52, 1.65, 1.82, 2.92],
    draw(pen, time, on) {
      const { c, block, floor, limb, mix, ease } = pen;
      floor(ground);
      const target = (i: number) => (i < 2 ? plate : core);
      const crit = (i: number) => on && i >= 2;
      const landed = fired.map((at) => time - at - flight);
      const last = landed.findLastIndex((since) => since > 0);
      const recoil = last >= 0 && crit(last) ? 22 * Math.exp(-7 * landed[last]!) : 0;
      // An armored beetle
      c.save();
      c.translate(recoil, 0);
      c.fillStyle = '#2c3442';
      for (const x of [-130, -60, 20, 100]) {
        c.beginPath();
        c.roundRect(bossX + x, ground - 60, 40, 60, 10);
        c.fill();
      }
      c.fillStyle = '#7d8ca3';
      c.beginPath();
      c.ellipse(bossX, ground - 48, 190, 260, 0, Math.PI, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#4c586b';
      c.lineWidth = 9;
      for (const [rx, ry] of [
        [128, 260],
        [52, 260],
      ] as const) {
        c.beginPath();
        c.ellipse(bossX, ground - 48, rx, ry, 0, Math.PI, Math.PI * 2);
        c.stroke();
      }
      c.fillStyle = '#4c586b';
      c.fillRect(bossX - 192, ground - 66, 384, 24);
      // Its face
      c.fillStyle = '#5d6b80';
      c.beginPath();
      c.roundRect(bossX - 236, ground - 128, 100, 92, 26);
      c.fill();
      c.fillStyle = '#17130f';
      c.beginPath();
      c.ellipse(bossX - 206, ground - 88, 9, 14, 0, 0, 7);
      c.fill();
      if (on) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 6);
        c.fillStyle = `rgba(255, 150, 30, ${0.25 + 0.15 * pulse})`;
        c.beginPath();
        c.arc(...core, 66 + pulse * 8, 0, 7);
        c.fill();
        c.fillStyle = '#ff8a1c';
        c.beginPath();
        c.arc(...core, 42, 0, 7);
        c.fill();
        c.fillStyle = '#ffe9a0';
        c.beginPath();
        c.arc(core[0] - 6, core[1] - 6, 22, 0, 7);
        c.fill();
      }
      c.restore();
      block(96, ground, { size: 96 });
      let health = 1;
      for (const [i, since] of landed.entries()) {
        const [tx, ty] = target(i);
        if (since > 0) health -= crit(i) ? 0.28 : 0.03;
        if (since > -flight && since <= 0) {
          const part = 1 + since / flight;
          const at = (p: number): [number, number] => [mix(150, tx, p), mix(392, ty, p)];
          limb([at(part), at(Math.max(0, part - 0.12))], 15, '#ffe27a');
        } else if (since > 0 && since < 0.3) {
          if (crit(i)) {
            drawBurst(pen, tx, ty, 130 + since * 120, '#ff9a2e', 12);
            drawBurst(pen, tx, ty, 76 + since * 80, '#fff6d0', 12);
          } else {
            // Bounces off
            const far = since * 420;
            limb(
              [
                [tx - 10 - far * 0.6, ty - far],
                [tx - 22 - far * 0.6, ty + 18 - far],
              ],
              10,
              '#ffe27a',
            );
            if (since < 0.12) drawBurst(pen, tx - 4, ty, 24, '#dfe6ee', 6);
          }
        }
      }
      if (time > 3.6) health = mix(health, 1, ease((time - 3.6) / 0.35));
      c.fillStyle = '#17130f';
      c.beginPath();
      c.roundRect(100, 28, 560, 44, 12);
      c.fill();
      c.fillStyle = '#ff5a4a';
      c.fillRect(108, 36, 544 * Math.max(0, health), 28);
    },
  },
});
