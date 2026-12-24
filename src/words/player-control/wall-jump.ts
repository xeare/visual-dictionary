import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';

const [leftWall, rightWall, floorY, topY, size] = [190, 540, 480, 170, 84];
type Hop = [starts: number, lasts: number, from: [number, number], to: [number, number], rise: number];
const hops: Hop[] = [
  [0.3, 0.4, [300, floorY], [rightWall - 38, 400], 60],
  [0.78, 0.44, [rightWall - 38, 400], [leftWall + 38, 290], 70],
  [1.3, 0.62, [leftWall + 38, 290], [630, topY], 125],
];

export default defineWord({
  name: 'Wall jump',
  summary: 'Kicks off a wall, going up',
  meaning:
    'Pressing jump while touching a wall launches the character up and away from it. Bouncing between two walls lets you climb a shaft.',
  ask: 'Add a wall jump: pressing jump against a wall launches the character up and away from it, with steering back toward the wall reduced for about 0.15 seconds. Do not require exact contact.',
  right: [
    'Leaves up and away from the wall',
    'Climbs by zigzagging between walls',
    'A visible kick at the wall',
  ],
  wrong: [
    'Pressing jump at the wall does nothing',
    'Climbing one wall straight up without pushing away',
    'A second jump in open air (that is a double jump)',
  ],
  searches:
    'bounce between walls wall kick climb shaft zigzag ninja parkour jump off wall mario megaman ricochet narrow',
  confusedWith: ['wall-slide', 'double-jump', 'ledge-grab', 'wall-run'],
  order: 75,
  picture: {
    kind: 'motion',
    background: '#c25a14',
    loop: 3,
    still: 0.98,
    frames: [0.5, 0.74, 1, 1.26, 1.62],
    draw(pen, time, on) {
      const { c, block, arrow, clamp, mix } = pen;
      c.fillStyle = '#421a05';
      c.fillRect(-900, -900, 900 + leftWall, 2400);
      c.fillRect(rightWall, topY, 1300, 1400);
      c.fillRect(-900, floorY, 2600, 900);
      const along = ([, , from, to, rise]: Hop, part: number): [number, number] => [
        mix(from[0], to[0], part),
        mix(from[1], to[1], part) - rise * 4 * part * (1 - part),
      ];
      const used = on ? hops : hops.slice(0, 1);
      const missed = hops[0]![0] + hops[0]![1];
      const slip = (t: number) => Math.min(floorY, 400 + 420 * Math.max(0, t - missed) ** 2);
      let [x, y] = hops[0]![2];
      let against = 0;
      used.forEach((hop) => {
        if (time < hop[0]) return;
        const part = clamp((time - hop[0]) / hop[1]);
        against = 0;
        [x, y] = along(hop, part);
        if (part === 1 && y > topY) against = 1;
      });
      if (!on && time > missed) y = slip(time);
      c.strokeStyle = '#ffffffd0';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.setLineDash([2, 17]);
      for (const hop of used) {
        c.beginPath();
        for (let part = 0; part <= 1; part += 0.02) {
          const [px, py] = along(hop, part);
          c.lineTo(px, py - size / 2);
        }
        if (!on) c.lineTo(rightWall - 38, floorY - size / 2);
        c.stroke();
      }
      c.setLineDash([]);
      // Each kick
      if (on)
        for (const hop of hops.slice(1)) {
          const since = time - hop[0];
          if (since < 0) continue;
          const [from, away] = [hop[2], hop[2][0] < 380 ? 1 : -1];
          c.save();
          c.globalAlpha = Math.max(0.55, 1 - since);
          drawBurst(pen, from[0] - away * 34, from[1] - 30, 46, '#fff6d0');
          c.restore();
          if (since < 0.44)
            arrow(
              [
                [from[0] + away * 34, from[1] + 24],
                [from[0] + away * 92, from[1] - 28],
              ],
              12,
            );
        }
      block(x, y, {
        size,
        stretch: against && (on || time < missed + 0.1) ? 1.3 : 1,
        alpha: clamp(time / 0.12) * clamp((3 - time) / 0.2),
        eyes: true,
      });
    },
  },
});
