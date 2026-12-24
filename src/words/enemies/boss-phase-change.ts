import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, scatter, stances } from '../../pictures/fight';
import type { Pen } from '../../pictures/picture';

const [changes, changed, over, loop] = [1.4, 1.8, 3.6, 4];
const [bossX, ground] = [500, 456];

/** The boss from the front. `fury` 0 is calm and round, 1 is spiky and wild. */
function drawBoss({ c, mix, limb }: Pen, time: number, fury: number) {
  const breath = Math.sin(time * mix(4.71, 14.1, fury)) * mix(4, 8, fury);
  const [w, h] = [mix(116, 128, fury), mix(112, 142, fury) + breath];
  const body = fury > 0.5 ? '#ff4a2e' : '#a78bea';
  const middle = ground - 22 - h;
  c.save();
  c.translate(bossX, middle);
  if (fury > 0) {
    c.fillStyle = '#ffb52e';
    c.beginPath();
    for (let i = 0; i < 26; i++) {
      const way = (i / 26) * Math.PI * 2 + Math.PI / 26;
      const reach = i % 2 ? 0.9 : 1 + 0.42 * fury;
      c.lineTo(Math.cos(way) * w * reach, Math.sin(way) * h * reach);
    }
    c.fill();
  }
  for (const side of [-1, 1]) {
    c.fillStyle = body;
    c.beginPath();
    c.ellipse(side * 54, h + 8, 42, 18, 0, 0, 7);
    c.fill();
    const lift = mix(40, -h * 0.85, fury);
    limb(
      [
        [side * w * 0.86, 10],
        [side * (w + 38), mix(34, -20, fury)],
        [side * (w + 40), lift],
      ],
      36,
      body,
    );
  }
  c.fillStyle = body;
  c.beginPath();
  c.ellipse(0, 0, w, h, 0, 0, 7);
  c.fill();
  for (const side of [-1, 1]) {
    c.fillStyle = '#fff';
    c.beginPath();
    c.ellipse(side * 40 - 14, -28, 27, 30, 0, 0, 7);
    c.fill();
    c.fillStyle = '#17130f';
    c.beginPath();
    c.arc(side * 40 - 24, -22, 11, 0, 7);
    c.fill();
    // A heavy lid when calm, an angry brow when not
    c.fillStyle = body;
    c.save();
    c.beginPath();
    c.ellipse(0, 0, w, h, 0, 0, 7);
    c.clip();
    c.translate(side * 40 - 14, -28);
    c.rotate(side * mix(0, -0.45, fury));
    c.fillRect(-42, -44, 84, mix(38, 32, fury));
    c.restore();
  }
  c.fillStyle = '#17130f';
  c.beginPath();
  c.roundRect(-14 - mix(26, 62, fury), 34, mix(52, 124, fury), mix(8, 46, fury), 6);
  c.fill();
  if (fury > 0.5) {
    c.fillStyle = '#fff';
    c.beginPath();
    for (let i = 0; i <= 10; i++) c.lineTo(-76 + i * 12.4, i % 2 ? 58 : 34);
    c.fill();
  }
  c.restore();
}

export default defineWord({
  name: 'Boss phase change',
  summary: 'Boss transforms partway through',
  meaning:
    'When its health drops past a set point, such as half, the boss changes shape and starts to fight differently. It feels like a second fight.',
  ask: 'Add a boss phase change: at half health, pause for a short transformation, then give the boss a new look and new, faster attacks. Do not only raise its damage.',
  right: [
    'It happens at a clear point on the health bar',
    'New shape and color, seen at a glance',
    'New attacks, not just harder ones',
  ],
  wrong: [
    'The same boss and attacks from start to end',
    'Only a color flash when it is hurt (that is a hit flash)',
    'Changing in the middle of an attack with no pause',
  ],
  searches:
    'second phase boss transforms final form half health bar enraged gets angry new attacks second form this is not even my final form rage mode boring boss',
  confusedWith: ['morph-targets', 'hit-flash', 'enrage', 'weak-point', 'splitting-enemy', 'arena'],
  order: 70,
  picture: {
    kind: 'motion',
    background: '#125a58',
    loop,
    still: 1.9,
    frames: [0.6, 1.3, 1.6, 2.24, 3.1],
    draw(pen, time, on) {
      const { c, clamp, ease, mix, floor, limb } = pen;
      floor(ground);
      // Health runs down, stops while the boss changes, then runs down again
      const half = clamp(time / changes);
      const rest = clamp((time - changed) / (over - changed));
      const health = time < over ? 1 - 0.5 * half - 0.38 * rest : mix(0.12, 1, ease((time - over) / 0.35));
      const fury = on ? ease((time - changes) / 0.25) - ease((time - over) / 0.3) : 0;
      const shaking = on && time > changes && time < changed ? Math.sin(time * 120) * 7 : 0;
      c.save();
      c.translate(shaking, 0);
      if (on && time > changes && time < changed) drawBurst(pen, bossX, 300, 260, '#fff6d0', 13);
      // Calm: one slow shot at a time. Wild: a fan of them
      const mouth: [number, number] = [bossX - 60, 350];
      const shot = (since: number, way: number, speed: number, size: number, color: string) => {
        const far = 90 + since * speed;
        const [x, y] = [mouth[0] - Math.cos(way) * far, mouth[1] - Math.sin(way) * far];
        if (x < 196 && y > 230) return;
        c.fillStyle = '#17130f';
        c.beginPath();
        c.arc(x, y, size + 5, 0, 7);
        c.fill();
        c.fillStyle = color;
        c.beginPath();
        c.arc(x, y, size, 0, 7);
        c.fill();
      };
      if (!on || time < changes || time > over + 0.2) {
        const since = (time + 0.75) % 1;
        shot(since, -0.02, 240, 19, '#cdbcff');
      } else if (time > changed)
        for (let wave = 0; wave < 5; wave++) {
          const since = time - changed - wave * 0.4;
          if (since > 0 && changed + wave * 0.4 < over - 0.2)
            for (let i = 0; i < 6; i++) shot(since, -0.1 + i * 0.33 + (wave % 2) * 0.16, 430, 18, '#ff4a2e');
        }
      drawBoss(pen, time, fury);
      c.restore();
      // The old shell bursts off
      const since = time - changes;
      if (on && since > 0 && since < 1.1)
        for (let i = 0; i < 12; i++) {
          const way = (i / 12) * Math.PI * 2 + 0.2;
          const far = 110 + since * 260 * (0.7 + 0.6 * scatter(i));
          c.save();
          c.globalAlpha = clamp((1.1 - since) / 0.3);
          c.translate(bossX + Math.cos(way) * far, 310 + Math.sin(way) * far + 260 * since * since);
          c.rotate(way + since * 5);
          c.scale(1.4, 1.4);
          c.fillStyle = '#a78bea';
          c.beginPath();
          c.moveTo(-26, -20);
          c.lineTo(28, -12);
          c.lineTo(12, 26);
          c.fill();
          c.restore();
        }
      // The player keeps shooting the whole time
      const pausing = time > changes && time < changed;
      drawFighter(
        pen,
        110,
        ground,
        {
          ...stances.guard,
          hands: [
            [82, 0],
            [50, -30],
          ],
        },
        { size: 0.62, sword: 0 },
      );
      const flown = (time * 2.5) % 1;
      if (!pausing) {
        const x = mix(180, bossX - 118, flown);
        limb(
          [
            [x - 24, 336],
            [x, 336],
          ],
          13,
          '#ffc93c',
        );
      }
      c.fillStyle = '#0b1f20';
      c.beginPath();
      c.roundRect(80, 26, 600, 44, 12);
      c.fill();
      c.fillStyle = '#7dff6a';
      c.fillRect(88, 34, 584 * health, 28);
      c.fillStyle = '#fff';
      c.fillRect(376, 18, 8, 60);
      c.beginPath();
      c.moveTo(380, 78);
      c.lineTo(364, 100);
      c.lineTo(396, 100);
      c.fill();
    },
  },
});
