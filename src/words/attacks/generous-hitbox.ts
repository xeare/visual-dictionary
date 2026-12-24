import { defineWord } from '../../dictionary/word';
import {
  drawBurst,
  drawFighter,
  fighterColors,
  fighterPoints,
  stanceAt,
  stances,
} from '../../pictures/fight';

export default defineWord({
  name: 'Generous hitbox',
  summary: 'Invisible hit area beats the blade',
  meaning:
    'A hitbox is the invisible area of an attack that counts as a hit. Making it a bit larger than the weapon turns frustrating near misses into hits. The outlines here are only for explanation.',
  ask: 'Use generous hitboxes for player attacks: make the hit area clearly larger than the visible weapon, extending past its tip. Do not enlarge enemy attacks, and never draw the area.',
  right: ['Near misses count as hits', 'The extra reach is too small to look like cheating'],
  wrong: [
    'Blows that seem to touch but do nothing',
    'Hits landing on enemies clearly out of reach',
    'The character slides closer instead (that is target magnetism)',
  ],
  searches:
    'hit box hurtbox collision bigger area sword passes through missed should have hit unfair near miss reach range hit detection forgiving outline debug',
  confusedWith: ['target-magnetism', 'coyote-time', 'splash-damage'],
  order: 90,
  picture: {
    kind: 'motion',
    background: '#1f5226',
    loop: 2.8,
    still: 0.86,
    frames: [0.2, 0.55, 0.72, 0.9, 1.5],
    draw(pen, time, on) {
      const { c, floor, ease, clamp } = pen;
      const [ground, size, sword] = [450, 1.08, 130];
      const lands = 0.7;
      floor(ground);
      const attack = stanceAt(
        [
          [0.1, stances.guard],
          [0.45, stances.windUp],
          [lands - 0.09, stances.windUp],
          [lands, stances.strike, 'fast'],
          [1.6, stances.strike],
          [2.2, stances.guard],
        ],
        time,
      );
      const since = time - lands;
      const hit = on && since >= 0;
      const settle = 1 - ease((time - 1.7) / 0.6);
      const shove = hit ? 34 * (1 - (1 - clamp((since - 0.12) / 0.3)) ** 3) * settle : 0;
      const target = stanceAt(
        [
          [lands, stances.guard],
          [lands + 0.05, hit ? stances.hurt : stances.guard, 'fast'],
          [1.6, on ? stances.hurt : stances.guard],
          [2.2, stances.guard],
        ],
        time,
      );
      const x = 205;
      const enemy = 556;
      drawFighter(pen, enemy + shove, ground, target, {
        facing: -1,
        size,
        sword: 0,
        colors: fighterColors.purple,
        hurt: hit && time < 1.8,
      });
      drawFighter(pen, x, ground, attack, { size, sword });
      // The body that can be hit
      const body = [enemy - 62, ground - 288, 124, 288] as const;
      c.setLineDash([16, 12]);
      c.strokeStyle = '#ffffffcc';
      c.lineWidth = 6;
      c.strokeRect(...body);
      c.setLineDash([]);
      if (since < 0 || since > 0.95) return;
      // The area that hits
      const { hand, tip } = fighterPoints(x, ground, stances.strike, { size, sword });
      const angle = Math.atan2(tip[1] - hand[1], tip[0] - hand[0]);
      const long = Math.hypot(tip[0] - hand[0], tip[1] - hand[1]);
      c.save();
      c.translate(...hand);
      c.rotate(angle);
      c.beginPath();
      if (on) c.roundRect(-14, -64, long + 82, 128, 14);
      else c.roundRect(4, -17, long + 2, 34, 6);
      c.fillStyle = '#ff40404d';
      c.fill();
      c.strokeStyle = '#ff5a4a';
      c.lineWidth = 9;
      c.stroke();
      c.restore();
      if (hit && since < 0.3) drawBurst(pen, 528, 318, 70 * (1 - since * 1.5));
    },
  },
});
