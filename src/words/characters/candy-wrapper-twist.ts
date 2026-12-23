import { defineWord } from '../../dictionary/word';

const [elbow, wrist, middle] = [226, 540, 236];
const stripes = 10;

export default defineWord({
  name: 'Candy-wrapper twist',
  summary: 'Turning the wrist pinches the arm',
  meaning:
    'When the hand turns over, the forearm collapses to a thin pinch, like the twisted end of a sweet wrapper. A real arm keeps its thickness and twists along its length.',
  ask: 'Fix the candy-wrapper twist: add twist bones along the forearm, or use dual quaternion skinning, so the turn spreads evenly and the arm keeps its thickness. The "with" picture shows the problem.',
  right: [
    'After the fix, the forearm stays equally thick',
    'The twist spreads gradually from elbow to wrist',
  ],
  wrong: [
    'The arm pinching thin when the palm turns',
    'All the twist happening at one spot, like a wrung towel',
  ],
  searches:
    'arm pinches thin wrist twist forearm collapse bow tie skinning rigging deform weird shrink broken wrist rotate volume loss',
  confusedWith: ['clipping', 'morph-targets'],
  order: 140,
  picture: {
    kind: 'motion',
    background: '#1d5a6c',
    loop: 3,
    still: 1.35,
    frames: [0.2, 0.7, 0.9, 1.35, 2.5],
    draw({ c, limb, ease }, time, on) {
      const turn = (ease((time - 0.3) / 0.9) - ease((time - 1.9) / 0.9)) * Math.PI * 0.95;
      // Upper arm
      limb(
        [
          [96, 560],
          [elbow - 6, middle + 8],
        ],
        134,
        '#c98a1c',
      );
      // Forearm in thin slices, with stripes that show how far each slice has turned
      const sliceAt = (x: number) => {
        const along = (x - elbow) / (wrist - elbow);
        const weight = ease((along - 0.08) / 0.84);
        // Averaging the two ends' positions, the cheap way, pulls the surface toward the middle
        const across = 1 - weight + weight * Math.cos(turn);
        const up = weight * Math.sin(turn);
        return {
          thick: (68 - along * 16) * (on ? Math.max(0.07, Math.hypot(across, up)) : 1),
          angle: on ? Math.atan2(up, across) : weight * turn,
        };
      };
      for (let x = elbow; x < wrist; x += 3) {
        const { thick, angle } = sliceAt(x);
        for (let i = 0; i < stripes; i++) {
          // The part of each stripe on the side facing us, from one edge to the other
          const start = ((i / stripes) * Math.PI * 2 + angle) % (Math.PI * 2);
          for (const lap of [0, -Math.PI * 2]) {
            const a = Math.max(-Math.PI / 2, start + lap);
            const b = Math.min(Math.PI / 2, start + lap + (Math.PI * 2) / stripes);
            if (b <= a) continue;
            c.fillStyle = i % 2 ? '#ffc93c' : '#e2405c';
            c.fillRect(x, middle + Math.sin(a) * thick, 4, (Math.sin(b) - Math.sin(a)) * thick + 0.8);
          }
        }
      }
      // Shade along the bottom and shine along the top
      for (const [from, to, color] of [
        [0.45, 1, '#30082044'],
        [-0.8, -0.5, '#ffffff55'],
      ] as const) {
        c.fillStyle = color;
        c.beginPath();
        for (let x = elbow; x <= wrist; x += 6) c.lineTo(x, middle + sliceAt(x).thick * from);
        for (let x = wrist; x >= elbow; x -= 6) c.lineTo(x, middle + sliceAt(x).thick * to);
        c.fill();
      }
      // The hand is flat, so it shows its edge halfway round. Pale palm, darker back.
      const flat = Math.cos(turn);
      const color = flat > 0 ? '#f0b98a' : '#ffe3c4';
      const half = Math.max(20, Math.abs(flat) * 58);
      for (let i = 0; i < 4; i++)
        limb(
          [
            [wrist + 70, middle + (i - 1.5) * 29 * flat],
            [wrist + 148 - Math.abs(i - 1.3) * 13, middle + (i - 1.5) * 32 * flat],
          ],
          27,
          color,
        );
      limb(
        [
          [wrist + 26, middle - 30 * flat],
          [wrist + 72, middle - 94 * flat],
        ],
        29,
        color,
      );
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(wrist - 8, middle - half, 104, half * 2, 26);
      c.fill();
      // Which way it is turning
      c.save();
      c.globalAlpha = 0.7;
      c.strokeStyle = c.fillStyle = '#fff';
      c.lineWidth = 10;
      c.lineCap = 'round';
      c.beginPath();
      c.ellipse(wrist + 10, middle, 34, 128, 0, 1.9, Math.PI * 2 - 1.9);
      c.stroke();
      c.beginPath();
      c.moveTo(wrist + 34, middle + 128);
      c.lineTo(wrist - 12, middle + 104);
      c.lineTo(wrist - 8, middle + 148);
      c.fill();
      c.restore();
    },
  },
});
