import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Damage flash',
  summary: 'Screen edges flash red',
  meaning:
    'The edges of the screen flash red for a moment when you, the player, get hurt. You notice it even if you were looking somewhere else.',
  ask: 'Add a damage flash: when the player is hurt, flash the screen edges red and fade it out within half a second; keep the middle clear.',
  right: ['Red at the edges, clear in the middle', 'Fades away quickly', 'Only when the player is hurt'],
  wrong: [
    'Losing health without noticing',
    'Red edges that stay (players read that as nearly dead)',
    'Edges that are always darker (that is a vignette)',
  ],
  searches:
    'red screen border hurt damage vignette hit indicator got hit taking damage bloody edges ouch first person shooter pain health loss warning',
  confusedWith: ['vignette', 'hit-flash', 'low-health-warning'],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#4aa3b5',
    loop: 2.6,
    still: 0.94,
    frames: [0.3, 0.6, 0.8, 0.96, 1.6],
    draw({ c, limb, clamp, mix, ease }, time, on) {
      const { a, d, e, f } = c.getTransform();
      const [left, top, w, h] = [-e / a, -f / d, c.canvas.width / a, c.canvas.height / d];
      const hit = 0.75;
      // A field with someone throwing a rock at you
      c.fillStyle = '#358a9c';
      c.beginPath();
      c.ellipse(190, 330, 230, 90, 0, 0, 7);
      c.ellipse(610, 330, 260, 120, 0, 0, 7);
      c.fill();
      c.fillStyle = '#4c8f3f';
      c.fillRect(left, 300, w, 900);
      const [x, feet, half, tall] = [380, 372, 62, 108];
      c.fillStyle = '#0003';
      c.beginPath();
      c.ellipse(x, feet, 86, 16, 0, 0, 7);
      c.fill();
      const reach = ease((time - 0.15) / 0.2) * (1 - ease((time - 0.8) / 0.4));
      c.fillStyle = '#8b3fc0';
      limb(
        [
          [x + half - 8, feet - 60],
          [x + half + 36, feet - mix(40, 112, reach)],
        ],
        24,
        '#7632a6',
      );
      c.beginPath();
      c.moveTo(x - half, feet);
      c.lineTo(x - half, feet - tall * 0.6);
      c.quadraticCurveTo(x - half, feet - tall, x, feet - tall);
      c.quadraticCurveTo(x + half, feet - tall, x + half, feet - tall * 0.6);
      c.lineTo(x + half, feet);
      c.fill();
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(x + side * 16, feet - tall + 4);
        c.lineTo(x + side * 42, feet - tall - 34);
        c.lineTo(x + side * 52, feet - tall + 26);
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(x + side * 24, feet - 66, 13, 0, 7);
        c.fill();
        c.fillStyle = '#17130f';
        c.beginPath();
        c.arc(x + side * 23, feet - 64, 6, 0, 7);
        c.fill();
        c.fillStyle = '#8b3fc0';
      }
      // The rock grows until it reaches you, then drops away
      const fly = clamp((time - 0.3) / (hit - 0.3));
      const fallen = Math.max(0, time - hit);
      if (time > 0.12 && fallen < 0.7) {
        const size = mix(18, 118, fly ** 2.4);
        const [rx, ry] = [mix(x + half + 40, 400, fly), mix(feet - 126, 270, fly) + 2600 * fallen ** 2];
        c.fillStyle = '#5d5a66';
        c.beginPath();
        for (let i = 0; i < 9; i++) {
          const turn = i * 0.698 + time * 3;
          const out = size * (0.86 + 0.14 * Math.cos(i * 2.3));
          c.lineTo(rx + Math.cos(turn) * out, ry + Math.sin(turn) * out);
        }
        c.fill();
        c.fillStyle = '#7d7a88';
        c.beginPath();
        c.ellipse(rx - size * 0.25, ry - size * 0.3, size * 0.42, size * 0.3, -0.5, 0, 7);
        c.fill();
      }
      // Your own hand and sword, so it is clear whose eyes these are
      limb(
        [
          [640, 430],
          [560, 210],
        ],
        20,
        '#eef4f7',
      );
      limb(
        [
          [604, 444],
          [678, 416],
        ],
        18,
        '#4a2a18',
      );
      limb(
        [
          [720, 640],
          [652, 462],
        ],
        62,
        '#ffc93c',
      );
      if (on && time > hit) {
        const strength = clamp((time - hit) / 0.04) * (1 - ease((time - hit - 0.2) / 0.45));
        c.save();
        c.translate(left + w / 2, top + h / 2);
        c.scale(w / 2, h / 2);
        const edge = c.createRadialGradient(0, 0, 0.62, 0, 0, 1.3);
        edge.addColorStop(0, `rgba(255, 0, 20, 0)`);
        edge.addColorStop(0.45, `rgba(240, 0, 20, ${0.8 * strength})`);
        edge.addColorStop(1, `rgba(190, 0, 16, ${strength})`);
        c.fillStyle = edge;
        c.fillRect(-1, -1, 2, 2);
        c.restore();
      }
      // Three hearts: one is lost
      for (let i = 0; i < 3; i++) {
        const lost = i === 2 && time > hit && time < 2.4;
        const [hx, hy] = [88 + i * 66, 74];
        c.fillStyle = lost ? '#0006' : '#fff';
        c.beginPath();
        c.moveTo(hx, hy + 26);
        c.bezierCurveTo(hx - 46, hy - 6, hx - 22, hy - 38, hx, hy - 12);
        c.bezierCurveTo(hx + 22, hy - 38, hx + 46, hy - 6, hx, hy + 26);
        c.fill();
      }
    },
  },
});
