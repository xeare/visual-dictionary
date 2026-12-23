import { defineWord } from '../../dictionary/word';
import {
  drawFighter,
  fighterColors,
  fighterPoints,
  stanceAt,
  stances,
  type Stance,
} from '../../pictures/fight';

const ready: Stance = {
  ...stances.crouch,
  hip: 80,
  lean: 0.42,
  feet: [
    [46, 0],
    [-50, 0],
  ],
  hands: [
    [14, -72],
    [-10, -66],
  ],
};
const past: Stance = {
  ...stances.strike,
  hip: 84,
  feet: [
    [74, 0],
    [-66, 0],
  ],
  hands: [
    [78, 6],
    [-44, -40],
  ],
  sword: 0.12,
};
const [enemy, start, end] = [325, 100, 520];

export default defineWord({
  name: 'Quick draw',
  summary: 'Flash past, then they fall',
  meaning:
    'A swordfighter waits with the blade sheathed, then draws, cuts and is suddenly standing behind the enemy. One thin line hangs in the air, everything is still for a beat, and only then does the enemy fall.',
  ask: 'Add a quick draw: hold a still pose with the sword sheathed, cross past the target in under 80 ms leaving one thin line, pause about half a second, then let the target collapse.',
  right: ['Long stillness, then one instant of movement', 'The enemy reacts late, after the pause'],
  wrong: [
    'You can follow the swing with your eyes',
    'The enemy falls the moment it is cut',
    'Many slashes (that is a flurry)',
  ],
  searches:
    'iaido iaijutsu iai samurai sheathed katana anime slash dash through one cut delayed cut vergil draw sword fast ninja standoff',
  confusedWith: ['dash', 'slash-arc', 'attack-lunge', 'flurry'],
  order: 44,
  picture: {
    kind: 'motion',
    background: '#3a4a5c',
    loop: 3.4,
    still: 1.12,
    frames: [0.4, 0.78, 1.15, 1.75, 2.1],
    draw(pen, time, on) {
      const { c, floor, clamp, mix } = pen;
      const [ground, size, cut, falls] = [445, 0.95, 0.72, on ? 1.6 : 0.95];
      floor(ground);
      const purple = { facing: -1, size, colors: fighterColors.purple } as const;
      const fade = clamp((time - 2.95) / 0.4);
      const fall = stanceAt(
        [
          [falls, stances.guard],
          [falls + 0.14, { ...stances.stagger, hip: 70 }],
          [
            falls + 0.42,
            {
              ...stances.down,
              turn: -1.57,
              feet: [
                [4, -84],
                [-2, -78],
              ],
            },
            'fast',
          ],
        ],
        time,
      );
      drawFighter(pen, enemy, ground, fall, { ...purple, sword: 0, hurt: time > falls, alpha: 1 - fade });
      if (fade) drawFighter(pen, enemy, ground, stances.guard, { ...purple, sword: 0, alpha: fade });
      if (!on) {
        // Walks up and swings
        const pose = stanceAt(
          [
            [0.45, stances.guard],
            [0.8, stances.windUp],
            [falls - 0.08, stances.windUp],
            [falls, stances.strike, 'fast'],
            [1.8, stances.strike],
            [2.4, stances.guard],
          ],
          time,
        );
        drawFighter(pen, 118, ground, pose, { size });
        return;
      }
      const go = clamp((time - cut) / 0.07);
      const x = time < 2.95 ? mix(start, end, go) : fade > 0.5 ? start : end;
      const alpha = time < 2.95 ? 1 : Math.abs(1 - 2 * fade);
      if (go > 0 && time < 2.4) {
        const line = 1 - clamp((time - falls) / 0.35);
        c.fillStyle = '#ffffff';
        c.globalAlpha = line;
        c.beginPath();
        c.moveTo(start + 40, 318);
        c.lineTo(enemy, 288 - 7);
        c.lineTo(end + 60, 246);
        c.lineTo(enemy, 288 + 7);
        c.fill();
        c.globalAlpha = 1;
        drawFighter(pen, start, ground, ready, { size, sword: 0, alpha: 0.3 * line });
      }
      const pose = time < cut ? ready : time < 2.95 || fade <= 0.5 ? past : ready;
      if (go > 0 && go < 1)
        for (const back of [70, 140, 210])
          drawFighter(pen, Math.max(start, x - back), ground, past, { size, alpha: 0.25 });
      const sheathed = pose === ready;
      const { hand } = fighterPoints(x, ground, pose, { size });
      const hip: [number, number] = sheathed ? hand : [x, ground - 88 * size];
      // The sheath at the hip
      c.save();
      c.globalAlpha = alpha;
      c.translate(...hip);
      c.rotate(2.75);
      c.fillStyle = '#1d1420';
      c.beginPath();
      c.roundRect(0, -8, 118, 16, 8);
      c.fill();
      if (sheathed) {
        c.fillStyle = '#eef4f7';
        c.beginPath();
        c.roundRect(-34, -6, 32, 12, 6);
        c.fill();
      }
      c.restore();
      drawFighter(pen, x, ground, pose, { size, sword: sheathed ? 0 : 130, alpha });
    },
  },
});
