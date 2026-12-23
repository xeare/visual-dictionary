import { defineWord } from '../../dictionary/word';
import {
  drawBurst,
  drawFighter,
  fighterColors,
  scatter,
  stanceAt,
  stances,
  type Stance,
} from '../../pictures/fight';

const braced: Stance = {
  ...stances.guard,
  hip: 94,
  lean: 0.3,
  feet: [
    [50, 0],
    [-56, 0],
  ],
  hands: [
    [40, -6],
    [30, -30],
  ],
};
const punch: Stance = {
  ...stances.strike,
  hands: [
    [86, -10],
    [-40, -44],
  ],
};

export default defineWord({
  name: 'Flurry',
  summary: 'Storm of blows, arms a blur',
  meaning:
    'So many quick hits in a row that you cannot tell them apart: you see many arms at once instead of one. The target shakes in place until a last, bigger blow ends it.',
  ask: 'Add a flurry: a rapid burst of small hits with several blurred arm copies visible at once, the target shaking in place, then a short pause and one bigger finishing blow. Avoid bright full-screen flashes.',
  right: ['Several arms are visible at the same time', 'The target cannot fall until the last blow'],
  wrong: [
    'One punch repeated slowly',
    'Large, clear, separate swings (that is a combo chain)',
    'Bright flashing at every hit',
  ],
  searches:
    'rapid punches barrage hundred fists jojo ora ora fast punching many hits multi hit rush machine gun punches blur arms',
  confusedWith: ['combo-chain', 'afterimage', 'speed-lines', 'quick-draw'],
  order: 42,
  picture: {
    kind: 'motion',
    background: '#a3283c',
    loop: 3,
    still: 1.02,
    frames: [0.2, 0.55, 0.95, 1.52, 1.85],
    draw(pen, time, on) {
      const { c, floor, clamp, limb } = pen;
      const [ground, size, x, enemy] = [450, 1.05, 260, 440];
      const [begins, stops, ends] = [0.4, 1.3, 1.55];
      floor(ground);
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      const last = on ? ends : 0.55;
      const since = time - last;
      const raining = on && time > begins && time < stops;
      const home = pen.ease((time - 2.3) / 0.5);
      const shove = since > 0 ? (on ? 120 : 26) * (1 - (1 - clamp(since / 0.35)) ** 3) * (1 - home) : 0;
      const shake = raining ? Math.sin(time * 62) * 6 : 0;
      const target = stanceAt(
        on
          ? [
              [begins, stances.guard],
              [begins + 0.1, { ...stances.hurt, lean: -0.25 }],
              [ends, { ...stances.hurt, lean: -0.25 }],
              [ends + 0.06, { ...stances.hurt, lean: -0.75 }, 'fast'],
              [2.1, { ...stances.hurt, lean: -0.6 }],
              [2.7, stances.guard],
            ]
          : [
              [last, stances.guard],
              [last + 0.05, stances.hurt, 'fast'],
              [1.1, stances.hurt],
              [1.6, stances.guard],
            ],
        time,
      );
      drawFighter(pen, enemy + shove + shake, ground, target, {
        ...purple,
        hurt: on ? time > begins + 0.05 && time < 2.3 : since > 0 && time < 1.3,
      });
      const pose = stanceAt(
        on
          ? [
              [0.1, stances.guard],
              [begins, braced],
              [stops, braced],
              [stops + 0.14, stances.windUp],
              [ends - 0.07, stances.windUp],
              [ends, punch, 'fast'],
              [2.1, punch],
              [2.7, stances.guard],
            ]
          : [
              [0.15, stances.guard],
              [0.4, stances.windUp],
              [last, punch, 'fast'],
              [1.1, punch],
              [1.6, stances.guard],
            ],
        time,
      );
      drawFighter(pen, x, ground, pose, { size, sword: 0 });
      if (raining) {
        // Many arms at once, each at its own moment of a punch
        const shoulder: [number, number] = [x + 25, ground - 98 - 76];
        const grown = clamp((time - begins) / 0.12) * clamp((stops - time) / 0.08);
        for (let i = 0; i < 15; i++) {
          const beat = time * 3.6 + scatter(i);
          const part = beat % 1;
          const out = Math.sin(part * Math.PI);
          const seed = Math.floor(beat) * 11 + i;
          const reach = 46 + 100 * out;
          const angle = -0.85 + 1.75 * scatter(seed + 50);
          const fist: [number, number] = [
            shoulder[0] + Math.cos(angle) * reach,
            shoulder[1] + Math.sin(angle) * reach,
          ];
          c.globalAlpha = grown * (0.35 + 0.6 * out);
          limb([shoulder, fist], 20, '#f0b428');
          c.fillStyle = '#ffe08a';
          c.beginPath();
          c.arc(...fist, 17, 0, 7);
          c.fill();
          if (out > 0.75) drawBurst(pen, fist[0] + 22, fist[1], 26 * out, '#ffd9b0', 7);
        }
        c.globalAlpha = 1;
      }
      if (since > 0 && since < 0.3)
        drawBurst(pen, on ? 420 : 412, 276, (on ? 130 : 62) * (1 - since * 1.7), '#fff6d0', on ? 12 : 9);
    },
  },
});
