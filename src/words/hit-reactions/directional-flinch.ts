import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const fromBehind: Stance = {
  ...stances.guard,
  hip: 102,
  lean: 0.62,
  feet: [
    [46, 0],
    [-28, 10],
  ],
  hands: [
    [-30, 66],
    [-52, 46],
  ],
};
const legGone: Stance = {
  ...stances.guard,
  hip: 76,
  lean: 0.42,
  feet: [
    [-44, 16],
    [-4, 0],
  ],
  hands: [
    [44, -60],
    [-54, -10],
  ],
};
const hits: [time: number, stance: Stance, at: [number, number], from: [number, number]][] = [
  [0.6, stances.hurt, [336, 212], [-1, 0]],
  [1.7, fromBehind, [424, 250], [1, 0]],
  [2.8, legGone, [336, 420], [-1, 0]],
];

export default defineWord({
  name: 'Directional flinch',
  summary: 'Reacts to where it was hit',
  meaning:
    'The body moves away from the spot that was hit: a blow to the face snaps the head back, a hit from behind throws the chest forward, a hit to the leg buckles that knee. One animation for everything looks false.',
  ask: 'Use directional flinches: choose the hit reaction by where and from which side the blow lands, at least front, back, and legs, always moving away from the impact. Do not reuse one animation.',
  right: ['The struck part moves first, away from the hit', 'Front, back and leg hits all look different'],
  wrong: ['The same backward flinch for every hit', 'Leaning toward the blow'],
  searches:
    'hit from behind back front leg shot headshot reaction wrong direction same animation every time locational damage hit location body part',
  confusedWith: ['hit-reaction', 'damage-direction-indicator', 'procedural-animation'],
  order: 15,
  picture: {
    kind: 'motion',
    background: '#55306e',
    loop: 3.9,
    still: 1.86,
    frames: [0.5, 0.75, 1.62, 1.86, 2.96],
    draw(pen, time, on) {
      const { c, floor, clamp, arrow } = pen;
      const [ground, size, x] = [462, 1.2, 380];
      floor(ground);
      const pose = stanceAt(
        [
          [0, stances.guard],
          ...hits.flatMap(([hit, stance]) => {
            const shown = on ? stance : stances.hurt;
            return [
              [hit, stances.guard],
              [hit + 0.07, shown, 'fast'],
              [hit + 0.38, shown],
              [hit + 0.78, stances.guard],
            ] as Parameters<typeof stanceAt>[0];
          }),
        ],
        time,
      );
      const recent = hits.find(([hit]) => time > hit && time < hit + 0.6);
      drawFighter(pen, x, ground, pose, {
        facing: -1,
        size,
        sword: 0,
        colors: fighterColors.purple,
        hurt: Boolean(recent),
      });
      for (const [hit, , at, from] of hits) {
        const until = hit - time;
        if (until > 0 && until < 0.4) {
          c.fillStyle = '#ffc93c';
          c.beginPath();
          c.arc(at[0] + from[0] * until * 900, at[1], 21, 0, 7);
          c.fill();
          c.fillStyle = '#ffc93c55';
          c.fillRect(
            Math.min(at[0] + from[0] * until * 900, at[0] + from[0] * (until * 900 + 90)),
            at[1] - 12,
            90,
            24,
          );
        }
        if (until <= 0 && until > -0.7) {
          c.globalAlpha = 1 - clamp((-until - 0.5) / 0.2);
          arrow(
            [
              [at[0] + from[0] * 190, at[1]],
              [at[0] + from[0] * 74, at[1]],
            ],
            14,
          );
          c.globalAlpha = 1;
          if (until > -0.28) drawBurst(pen, ...at, 72 * (1 + until * 2));
        }
      }
    },
  },
});
