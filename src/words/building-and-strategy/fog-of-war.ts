import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { enemyRed, disc, line, along, house, type Point } from '../../pictures/sketch';
import { drawFromAbove } from '../../pictures/top-down';

const path: Point[] = [
  [90, 420],
  [240, 380],
  [330, 220],
  [500, 170],
  [650, 300],
];

export default defineWord({
  name: 'Fog of war',
  summary: 'Map stays dark until you explore',
  meaning:
    'Parts of the map you have not visited are hidden. Places you have left stay visible but dimmed, without showing enemies there now.',
  ask: 'Add fog of war: black where nobody has been, dimmed and frozen where you have been, and fully lit only within sight of your units, with soft edges. Hide enemies outside current sight.',
  right: ['Three states: unseen, remembered and visible', 'Soft edges that follow your units'],
  wrong: [
    'Enemies visible inside the dark',
    'Everything revealed forever after one visit',
    'Weather fog (that is height fog)',
  ],
  searches:
    'unexplored black map reveal exploration rts hidden enemies scouting shroud starcraft civilization age of empires dark area',
  confusedWith: ['height-fog', 'minimap', 'vision-cone'],
  order: 60,
  picture: {
    kind: 'motion',
    background: '#6fa65a',
    loop: 4.6,
    still: 2.4,
    frames: [0.2, 1.2, 2.2, 3.2, 4.3],
    draw(pen, time, on) {
      const { c } = pen;
      line(
        c,
        [
          [-50, 460],
          [240, 380],
          [340, 210],
          [520, 160],
          [820, 330],
        ],
        52,
        '#d9bd84',
      );
      for (let i = 0; i < 26; i++) {
        const [x, y] = [scatter(i) * 780, scatter(i + 40) * 640 - 60];
        if (Math.abs(y - 300) < 90 && x > 150 && x < 560) continue;
        disc(c, x, y, 27, '#2f6d39');
        disc(c, x - 5, y - 6, 16, '#438748');
      }
      house(c, 420, 440, 120);
      house(c, 610, 130, 110, '#e8c0b0', '#7a3fa0');
      const t = time / 4.2;
      const [x, y, facing] = along(path, t);
      const sight = 135;
      const foes: Point[] = [
        [640, 200],
        [540, 300],
        [150, 160],
      ];
      for (const foe of foes)
        if (!on || Math.hypot(foe[0] - x, foe[1] - y) < sight)
          drawFromAbove(pen, ...foe, 2.6, { size: 26, color: enemyRed });
      drawFromAbove(pen, x, y, facing, { size: 30 });
      if (!on) return;
      /** Darkens everything but a soft-edged hole around each of the given places. */
      const shroud = (color: string, places: Point[], reach: number) => {
        c.save();
        c.fillStyle = color;
        c.beginPath();
        c.rect(-900, -900, 2600, 2400);
        for (let py = -80; py < 600; py += 3) {
          const spans = places
            .flatMap(([cx, cy]) => {
              const half = reach ** 2 - (py + 1.5 - cy) ** 2;
              return half > 0 ? [[cx - Math.sqrt(half), cx + Math.sqrt(half)] as Point] : [];
            })
            .sort((a, b) => a[0] - b[0]);
          let end = -Infinity;
          for (const [from, to] of spans) {
            const start = Math.max(from, end);
            if (to > start) c.rect(start, py, to - start, 3);
            end = Math.max(end, to);
          }
        }
        c.fill('evenodd');
        c.restore();
      };
      const been = Array.from({ length: 40 }, (_, i) => (i / 39) * t).map(
        (part) => along(path, part).slice(0, 2) as Point,
      );
      for (const grow of [0, 9, 18]) shroud('#0a0d143c', [[x, y]], sight - grow * 0.6);
      for (const grow of [0, 8, 16]) shroud('#05070dd0', been, sight + 16 - grow);
    },
  },
});
