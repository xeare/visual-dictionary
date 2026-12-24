import { defineWord } from '../../dictionary/word';
import { drawFighter, fighterColors, scatter, stanceAt, stances, type Stance } from '../../pictures/fight';

const rigid: Stance = {
  ...stances.guard,
  hip: 116,
  lean: -0.06,
  feet: [
    [44, 0],
    [-44, 0],
  ],
  hands: [
    [74, 44],
    [-74, 44],
  ],
};

export default defineWord({
  name: 'Electrocution',
  summary: 'Body locks stiff, sparks crawl over',
  meaning:
    'An electric hit makes every muscle lock. The body goes stiff with arms and legs spread and trembles very fast on the spot, with small lightning bolts crawling over it, then drops when the current stops.',
  ask: 'Add an electrocution reaction: snap the target into a stiff spread pose, tremble it a few pixels very fast in place, crawl small arcs over the body, then let it go limp. No strobing brightness.',
  right: [
    'Stiff limbs, fast tiny trembling',
    'Arcs jump between points on the body',
    'Goes limp when it ends',
  ],
  wrong: [
    'Flopping around loosely',
    'Being pushed back (that is knockback)',
    'The whole screen flickering, which can trigger seizures',
  ],
  searches:
    'electric shock shocked zapped taser lightning stun electrified tesla coil skeleton cartoon paralyzed current buzz jolt pikachu',
  confusedWith: ['lightning-arc', 'hitstun', 'jitter', 'frozen-solid', 'chain-lightning'],
  order: 34,
  picture: {
    kind: 'motion',
    background: '#1f2a44',
    loop: 3.2,
    still: 1.1,
    frames: [0.2, 0.6, 1.1, 1.5, 2.25],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      const [ground, size, starts, stops, x] = [470, 1.25, 0.5, 1.75, 400];
      floor(ground);
      const live = time > starts && time < stops;
      const shaking = on && live;
      const pose = stanceAt(
        on
          ? [
              [starts, stances.guard],
              [starts + 0.06, rigid, 'fast'],
              [stops, rigid],
              [stops + 0.3, { ...stances.crouch, hip: 58, lean: 0.85 }],
              [2.5, { ...stances.crouch, hip: 62, lean: 0.75 }],
              [3, stances.guard],
            ]
          : [
              [starts, stances.guard],
              [starts + 0.06, stances.hurt, 'fast'],
              [1, stances.hurt],
              [1.5, stances.guard],
            ],
        time,
      );
      // The live cable that touches the target
      const swing = clamp((time - 0.15) / (starts - 0.15)) - clamp((time - stops) / 0.4);
      const tip: [number, number] = [x - 46 - 190 * (1 - swing), 318 - 90 * (1 - swing)];
      c.strokeStyle = '#0b0f1a';
      c.lineWidth = 16;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(60, -20);
      c.bezierCurveTo(50, 300, tip[0] - 160, tip[1] + 110, tip[0] - 14, tip[1]);
      c.stroke();
      const shake = shaking ? Math.sin(time * 118) * 5 : 0;
      if (shaking) {
        const glow = c.createRadialGradient(x, 320, 30, x, 320, 230);
        glow.addColorStop(0, '#6fd6ff88');
        glow.addColorStop(1, '#6fd6ff00');
        c.fillStyle = glow;
        c.fillRect(0, 0, 760, 520);
      }
      drawFighter(pen, x + shake, ground, pose, {
        facing: -1,
        size,
        sword: 0,
        colors: fighterColors.purple,
        hurt: time > starts && time < (on ? 2.6 : 1.2),
      });
      c.fillStyle = '#ffb02e';
      c.beginPath();
      c.arc(...tip, 11, 0, 7);
      c.fill();
      if (shaking) {
        // Bolts between points of the stiff body. They move about, but there are always as many.
        const spots: [number, number][] = [
          [x - 118, 192],
          [x - 4, 150],
          [x + 118, 192],
          [x - 40, 268],
          [x + 34, 288],
          [x - 6, 326],
          [x - 62, 396],
          [x + 62, 396],
          [x - 60, 456],
          [x + 60, 456],
        ];
        const beat = Math.floor(time * 9);
        for (let i = 0; i < 9; i++) {
          const from = spots[(i + beat) % spots.length]!;
          const to = spots[(i + beat + 1 + Math.floor(scatter(beat + i * 7) * 3)) % spots.length]!;
          c.beginPath();
          for (let k = 0; k <= 6; k++) {
            const part = k / 6;
            const off = k % 6 ? (scatter(beat * 13 + i * 31 + k) - 0.5) * 52 : 0;
            c.lineTo(
              from[0] + (to[0] - from[0]) * part + off,
              from[1] + (to[1] - from[1]) * part - off * 0.7,
            );
          }
          c.lineJoin = 'miter';
          c.strokeStyle = '#49c6ff';
          c.lineWidth = 9;
          c.stroke();
          c.strokeStyle = '#f4fdff';
          c.lineWidth = 4;
          c.stroke();
        }
      }
    },
  },
});
