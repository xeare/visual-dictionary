import { defineWord } from '../../dictionary/word';
import { drawFighter, fighterPoints, scatter, stanceAt, stances, type Stance } from '../../pictures/fight';

const gather: Stance = {
  ...stances.guard,
  hip: 88,
  lean: -0.12,
  feet: [
    [52, 0],
    [-58, 0],
  ],
  hands: [
    [62, 10],
    [56, -14],
  ],
};
const release: Stance = {
  ...gather,
  hip: 92,
  lean: 0.3,
  hands: [
    [84, 0],
    [78, -22],
  ],
};

export default defineWord({
  name: 'Charge-up',
  summary: 'Light pulled in before the blast',
  meaning:
    'Before a big attack, streaks and specks rush inward to one point, which swells and brightens. It says "something strong is coming" and makes the release feel earned.',
  ask: 'Add a charge-up: for 0.5 to 2 seconds, pull streaks inward to one point that grows and brightens, then release. Particles must never drift outward while charging.',
  right: ['Everything moves toward one point', 'The point grows until the release'],
  wrong: ['The blast appears from nothing', 'Specks drifting outward, which looks like a leak'],
  searches:
    'charging power gather energy suck in build up wind up spell cast hold button big attack kamehameha absorb before shot',
  confusedWith: [
    'anticipation',
    'aura',
    'particles',
    'energy-beam',
    'effect-timing',
    'cooldown-sweep',
    'chest-opening-buildup',
    'level-up-burst',
  ],
  order: 120,
  picture: {
    kind: 'motion',
    background: '#1b2450',
    loop: 3,
    still: 1.3,
    frames: [0.3, 0.8, 1.35, 1.68, 1.95],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      const [x, ground, size] = [215, 476, 1.12];
      const [starts, fires] = [0.25, 1.6];
      floor(ground);
      const stance = stanceAt(
        [
          [0, stances.guard],
          [0.3, gather],
          [1.56, gather],
          [1.64, release, 'fast'],
          [2.3, release],
          [2.8, stances.guard],
        ],
        time,
      );
      const rest = fighterPoints(x, ground, gather, { size, sword: 0 }).hand;
      const [px, py] = [rest[0] + 62, rest[1] + 6];
      const glow = (gx: number, gy: number, r: number, strength: number) => {
        const light = c.createRadialGradient(gx, gy, 0, gx, gy, r);
        light.addColorStop(0, `rgba(255, 214, 120, ${strength})`);
        light.addColorStop(0.4, `rgba(255, 140, 50, ${strength * 0.45})`);
        light.addColorStop(1, 'rgba(255, 110, 40, 0)');
        c.fillStyle = light;
        c.fillRect(gx - r, gy - r, r * 2, r * 2);
      };
      const orb = (gx: number, gy: number, r: number) => {
        glow(gx, gy, r * 2.6, 0.9);
        for (const [part, color] of [
          [1, '#ffb13d'],
          [0.72, '#ffe08a'],
          [0.45, '#ffffff'],
        ] as const) {
          c.fillStyle = color;
          c.beginPath();
          c.arc(gx, gy, r * part, 0, 7);
          c.fill();
        }
      };
      const charge = clamp((time - starts) / (fires - starts));
      if (on && time > starts && time < fires) {
        for (let i = 0; i < 20; i++) {
          // Each streak starts far out and speeds up as it falls in.
          const life = 0.55;
          const beat = (time - starts) / life + scatter(i);
          const part = beat % 1;
          if (Math.floor(beat) < 1 && part < scatter(i)) continue;
          if (time - part * life + life > fires + 0.05) continue;
          const angle = i * 2.39996;
          const far = 130 + 85 * scatter(i + 120);
          // A comet spiraling in: fat bright head toward the point, thin tail behind it.
          const spot = (p: number): [number, number] => {
            const r = 20 + far * (1 - p ** 1.7);
            const a = angle + 1.1 * p ** 1.4;
            return [px + Math.cos(a) * r, py + Math.sin(a) * r];
          };
          const wide = 8 + 7 * scatter(i + 200);
          const links = 14;
          for (let j = links; j >= 0; j--) {
            const old = part - (j / links) * 0.3;
            if (old < 0) continue;
            const fresh = 1 - j / links;
            c.fillStyle = `rgba(255, ${140 + 100 * fresh}, ${50 + 130 * fresh}, ${clamp(part * 4) * (0.1 + 0.9 * fresh)})`;
            c.beginPath();
            c.arc(...spot(old), wide * (0.15 + 0.85 * fresh), 0, 7);
            c.fill();
          }
        }
      }
      drawFighter(pen, x, ground, stance, { size, sword: 0 });
      if (on && time > starts && time < fires) {
        c.save();
        c.globalAlpha = 0.9 * clamp((time - starts) * 5);
        const slide = 14 * Math.sin(((time - starts) * Math.PI) / 0.45) ** 2;
        for (const angle of [-2.25, -0.82, 0, 0.72]) {
          const spot = (r: number): [number, number] => [px + Math.cos(angle) * r, py + Math.sin(angle) * r];
          pen.arrow([spot(318 - slide), spot(238 - slide)], 18);
        }
        c.restore();
      }
      if (on && time > starts && time < fires) orb(px, py, 8 + 48 * charge ** 1.3);
      const since = time - fires;
      if (since > 0 && since < 0.75) orb(px + 60 + since * 900, py, 58);
    },
  },
});
