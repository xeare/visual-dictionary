import { defineWord } from '../../dictionary/word';
import {
  drawFighter,
  fighterColors,
  fighterPoints,
  stanceAt,
  stances,
  type Stance,
} from '../../pictures/fight';

export default defineWord({
  name: 'Recovery',
  summary: 'Stuck for a moment after swinging',
  meaning:
    'After a big attack the whole body is stuck for a moment before it can do anything else. That makes heavy attacks feel heavy, and gives the opponent a chance to hit back.',
  ask: 'Add recovery: after a heavy attack lands or misses, hold the ending pose, then rise slowly, about 0.5 to 1 second in total. Do not snap straight back to the idle stance.',
  right: [
    'The attacker stays low, blade down, unable to act',
    'Heavy attacks take longer to recover than light ones',
  ],
  wrong: [
    'Snapping back to ready the instant the blow lands',
    'Only loose parts keep moving (that is follow-through)',
  ],
  searches:
    'endlag end lag commitment committed stuck after attack heavy weapon weight opening punish slow greatsword hammer vulnerable cooldown weightless spam souls',
  confusedWith: ['follow-through', 'animation-canceling', 'guard-break'],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#566b1c',
    loop: 3.2,
    still: 1.35,
    frames: [0.5, 0.72, 1.05, 1.5, 2.1],
    draw(pen, time, on) {
      const { c, floor, ease, clamp } = pen;
      const [ground, size, sword] = [430, 1.05, 190];
      const lands = 0.7;
      floor(ground);
      const raised: Stance = {
        ...stances.windUp,
        hands: [
          [-20, 66],
          [4, 60],
        ],
        sword: 2.25,
      };
      const buried: Stance = {
        ...stances.strike,
        hip: 82,
        lean: 0.85,
        feet: [
          [70, 0],
          [-58, 0],
        ],
        hands: [
          [52, -46],
          [44, -52],
        ],
        sword: -0.44,
      };
      const slumped: Stance = { ...buried, hip: 76, lean: 1 };
      const pose = stanceAt(
        [
          [0.05, stances.guard],
          [0.42, raised],
          [0.6, raised],
          [lands, buried, 'fast'],
          ...((on
            ? [
                [1.05, slumped],
                [1.35, buried],
                [1.65, slumped],
                [2.5, stances.guard],
              ]
            : [
                [lands + 0.1, buried],
                [lands + 0.2, stances.guard],
              ]) as Parameters<typeof stanceAt>[0]),
        ],
        time,
      );
      const stuck = on && time > 1 && time < 1.75;
      const x = 200 + (stuck ? Math.sin(time * 40) * 2.5 : 0);
      const hop = clamp((time - 0.5) / 0.28);
      const enemy = 510 + 120 * hop - 120 * ease((time - 2.3) / 0.7);
      drawFighter(
        pen,
        enemy,
        ground - Math.sin(hop * Math.PI) * 50,
        hop > 0 && hop < 1 ? stances.jump : stances.guard,
        {
          facing: -1,
          size,
          sword: 90,
          colors: fighterColors.purple,
        },
      );
      drawFighter(pen, x, ground, pose, { size, sword });
      const since = time - lands;
      const [crack] = fighterPoints(x, ground, buried, { size, sword }).tip;
      // The dent in the ground, in both versions
      if (since > 0) {
        c.globalAlpha = 1 - ease((time - 2.6) / 0.4);
        c.fillStyle = '#161c04';
        c.beginPath();
        for (const [cx, cy] of [
          [-62, 0],
          [-30, 12],
          [-14, 6],
          [4, 40],
          [18, 9],
          [40, 18],
          [70, 0],
        ] as const)
          c.lineTo(crack + cx, ground + cy);
        c.fill();
        c.globalAlpha = 1;
      }
      // Drops of effort while stuck
      if (on && time > 0.95 && time < 2.2) {
        const [hx, hy] = fighterPoints(x, ground, pose, { size, sword }).head;
        c.fillStyle = '#a8ecff';
        for (let i = 0; i < 4; i++) {
          const part = (time * 1.25 + i * 0.27) % 1;
          const angle = -2.5 + i * 0.52;
          c.globalAlpha = 1 - part ** 2;
          c.save();
          c.translate(hx + Math.cos(angle) * (48 + 42 * part), hy + Math.sin(angle) * (48 + 42 * part));
          c.rotate(angle + Math.PI / 2);
          c.beginPath();
          c.ellipse(0, 0, 8, 14, 0, 0, 7);
          c.fill();
          c.restore();
        }
        c.globalAlpha = 1;
      }
      if (since > 0 && since < 0.7) {
        const puff = clamp(since / 0.7);
        c.fillStyle = `rgba(240, 235, 200, ${0.8 * (1 - puff)})`;
        for (const side of [-1, 1])
          for (let i = 1; i < 4; i++) {
            c.beginPath();
            c.arc(
              crack + side * i * (14 + 26 * puff),
              ground - 8 - 12 * puff * (4 - i),
              12 + 12 * puff,
              0,
              7,
            );
            c.fill();
          }
      }
    },
  },
});
