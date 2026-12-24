import { defineWord } from '../../dictionary/word';
import { hoop, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Swarm surround',
  summary: 'Enemies form a ring around you',
  meaning:
    'Instead of lining up behind each other, the enemies spread out so that each approaches from its own side, closing you in from all directions.',
  ask: 'Add a swarm surround: give every enemy its own spot on a circle around the player, assign the nearest free spot, move there along curves, and keep the spots while the player moves.',
  right: ['Gaps between them stay even', 'They arrive from all sides'],
  wrong: ['A single clump pushing from one side', 'Enemies overlapping in the same place'],
  searches:
    'encircle zombies conga line stack up behind each other circle player horde kiting train surround closing in',
  confusedWith: ['flanking', 'attack-tokens', 'flocking', 'ambush', 'summoner'],
  order: 38,
  picture: {
    kind: 'motion',
    background: '#51332f',
    loop: 4,
    still: 2.4,
    frames: [0.3, 1.1, 1.9, 2.7, 3.6],
    draw(pen, time, on) {
      const { c, ease, mix } = pen;
      drawTiles(pen);
      const count = 9;
      const player: Point = [400, 260];
      if (on) hoop(c, ...player, 128, 5, '#ffffff50');
      for (let i = 0; i < count; i++) {
        const start: Point = [-60 - (i % 3) * 62 + 40, 170 + Math.floor(i / 3) * 90];
        // Spots alternate above and below, so the ones in front go farthest around
        const a = Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * ((Math.PI * 2) / count);
        const goal: Point = on
          ? [player[0] + Math.cos(a) * 128, player[1] + Math.sin(a) * 128]
          : [player[0] - 78 - (i % 5) * 44, player[1] + (((i * 2) % 3) - 1) * 26];
        const t = ease((time - 0.1) / (on ? 2.5 : 1.9));
        const swing = on ? Math.sin(t * Math.PI) * Math.sin((a - Math.PI) / 2) * -200 : 0;
        const [x, y] = [mix(start[0], goal[0], t), mix(start[1], goal[1], t) + swing];
        drawFromAbove(pen, x, y, Math.atan2(player[1] - y, player[0] - x), { size: 27, color: '#7fbf5a' });
      }
      drawFromAbove(pen, ...player, Math.PI, { size: 38 });
    },
  },
});
