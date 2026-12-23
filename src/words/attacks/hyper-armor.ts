import { defineWord } from '../../dictionary/word';
import {
  drawBurst,
  drawFighter,
  fighterColors,
  fighterPoints,
  stanceAt,
  stances,
  type Stance,
} from '../../pictures/fight';

export default defineWord({
  name: 'Hyper armor',
  summary: 'Gets hit, keeps swinging anyway',
  meaning:
    'During a heavy attack, small hits still hurt the attacker but cannot interrupt the swing. A flash or shudder shows the hit was shrugged off. Also called super armor; games use the two names differently.',
  ask: 'Give this heavy attack hyper armor: hits taken during the swing do damage and cause a short shake and flash, but never interrupt it. Do not make the attacker invincible.',
  right: ['Hits spark and shake the attacker, the swing goes on', 'A glow or flash shows when it is active'],
  wrong: [
    'Every light tap cancels the big swing',
    'No reaction at all, so hits seem to miss',
    'Taking no damage (that is invincibility)',
  ],
  searches:
    'super armor poise unstoppable uninterruptible tank through hits keeps attacking interrupted flinch giant boss heavy swing gets stopped shrug off',
  confusedWith: ['hit-flash', 'charge-attack', 'armor-break'],
  order: 60,
  picture: {
    kind: 'motion',
    background: '#4c1a4a',
    loop: 3.2,
    still: 0.79,
    frames: [0.5, 0.79, 1.16, 1.46, 1.8],
    draw(pen, time, on) {
      const { c, floor, ease, clamp } = pen;
      const ground = 455;
      const pokes = [0.75, 1.12];
      const lands = 1.42;
      floor(ground);
      const raised: Stance = {
        ...stances.windUp,
        feet: [
          [44, 0],
          [-54, 0],
        ],
        hands: [
          [-50, 48],
          [-10, 54],
        ],
        sword: 2.2,
      };
      const heavy = { size: 1.12, sword: 150 };
      const poke = [...pokes].reverse().find((hit) => time >= hit);
      const since = poke === undefined ? 9 : time - poke;
      // The big swing: carried through, or knocked out of it by each small hit
      const pose = on
        ? stanceAt(
            [
              [0.05, stances.guard],
              [0.5, raised],
              [1.33, raised],
              [lands, stances.strike, 'fast'],
              [2.2, stances.strike],
              [2.8, stances.guard],
            ],
            time,
          )
        : stanceAt(
            [
              [0.05, stances.guard],
              [0.5, raised],
              [0.75, raised],
              [0.8, stances.hurt, 'fast'],
              [0.95, stances.hurt],
              [1.1, { ...stances.hurt, lean: -0.15 }],
              [1.17, { ...stances.hurt, lean: -0.55 }, 'fast'],
              [2, stances.hurt],
              [2.7, stances.guard],
            ],
            time,
          );
      const struck = on ? 0 : pokes.reduce((sum, hit) => sum + 26 * clamp((time - hit) / 0.12), 0);
      const shake = on && since < 0.2 ? Math.sin(time * 110) * 7 * (1 - since / 0.2) : 0;
      const x = 225 - struck * (1 - ease((time - 2.2) / 0.6)) + shake;
      // Quick jabs from the smaller fighter
      const jab: Stance = {
        ...stances.strike,
        hands: [
          [86, -6],
          [-40, -40],
        ],
        sword: 0.02,
      };
      const drawn: Stance = {
        ...stances.guard,
        hands: [
          [-20, -20],
          [36, -30],
        ],
        sword: 0.1,
      };
      const hit = on && time >= lands;
      const shove = hit
        ? 150 * (1 - (1 - clamp((time - lands) / 0.4)) ** 3) * (1 - ease((time - 2.3) / 0.7))
        : 0;
      const small = stanceAt(
        [
          [0.4, stances.guard],
          [0.66, drawn],
          [0.75, jab, 'fast'],
          [0.88, jab],
          [1.03, drawn],
          [1.12, jab, 'fast'],
          ...((on
            ? [
                [1.3, jab],
                [lands, stances.guard],
                [lands + 0.05, stances.hurt, 'fast'],
                [2.3, stances.hurt],
              ]
            : [
                [1.35, jab],
                [1.7, stances.guard],
              ]) as Parameters<typeof stanceAt>[0]),
          [2.8, stances.guard],
        ],
        time,
      );
      if (on && time > 0.35 && time < lands + 0.12) {
        // A bright rim around the whole body while nothing can stop it
        const wide = since < 0.2 ? 13 : 8;
        const color = since < 0.14 ? '#ffffff' : '#ff7a1a';
        c.save();
        c.beginPath();
        c.rect(-900, -900, 2600, 900 + ground);
        c.clip();
        for (let i = 0; i < 14; i++) {
          const angle = (i / 14) * Math.PI * 2;
          drawFighter(pen, x + Math.cos(angle) * wide, ground + Math.sin(angle) * wide, pose, {
            ...heavy,
            colors: [color, color, color],
            swordColor: color,
          });
        }
        c.restore();
      }
      drawFighter(pen, 455 + shove, ground, small, {
        facing: -1,
        size: 0.92,
        sword: 84,
        colors: fighterColors.purple,
        hurt: hit && time < 2.5,
      });
      drawFighter(pen, x, ground, pose, { ...heavy, hurt: !on && time > 0.75 && time < 2.2 });
      if (since < 0.17) {
        const [, chestY] = fighterPoints(x, ground, pose, heavy).chest;
        drawBurst(pen, 262 - struck, chestY + 8, 58 * (1 - since * 2));
      }
      if (hit && time < lands + 0.24) drawBurst(pen, 480, 285, 135 * (1 - (time - lands) * 1.6));
    },
  },
});
