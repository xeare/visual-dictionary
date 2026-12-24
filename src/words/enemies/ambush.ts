import { defineWord } from '../../dictionary/word';
import { enemyRed, disc, line, write, type Point } from '../../pictures/sketch';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Ambush',
  summary: 'Hidden enemies spring out at once',
  meaning:
    'Enemies wait out of sight behind doors, corners or grass and all attack together when you walk into the middle. A small hint beforehand makes it a scare rather than a cheat.',
  ask: 'Add an ambush: hide enemies beside the route, give one subtle hint such as a shadow or sound, trigger when the player reaches the middle, and give about half a second to react.',
  right: ['Nothing seems wrong until the trap springs', 'They come from several sides together'],
  wrong: ['Enemies standing in plain view', 'Enemies appearing from thin air', 'Damage before you can react'],
  searches:
    'surprise attack hiding enemies jump out trap sneak attack behind corner jump scare closet raptor waiting bushes',
  confusedWith: ['flanking', 'spawn-warning', 'swarm-surround'],
  order: 37,
  picture: {
    kind: 'motion',
    background: '#26361f',
    loop: 4,
    still: 2,
    frames: [0.4, 1.3, 1.8, 2.1, 3.2],
    draw(pen, time, on) {
      const { c, ease, mix, clamp } = pen;
      const springs = 1.7;
      drawTiles(pen);
      line(
        c,
        [
          [-200, 260],
          [1000, 260],
        ],
        120,
        '#a58f62',
      );
      const x = mix(-20, 380, clamp(time / springs));
      const homes: Point[] = [
        [250, 110],
        [510, 110],
        [250, 415],
        [510, 415],
      ];
      const goals: Point[] = [
        [325, 205],
        [435, 205],
        [325, 318],
        [435, 318],
      ];
      for (const [i, home] of homes.entries()) {
        const out = on ? ease((time - springs - 0.05) / 0.28) : 0;
        const from: Point = on ? home : [540 + (i % 2) * 74, 226 + Math.floor(i / 2) * 68];
        const at: Point = [mix(from[0], goals[i]![0], out), mix(from[1], goals[i]![1], out)];
        drawFromAbove(pen, ...at, on ? Math.atan2(260 - at[1], 380 - at[0]) : Math.PI, {
          size: 30,
          color: enemyRed,
        });
      }
      for (const [i, [hx, hy]] of homes.entries()) {
        const rustle = on && time > 1.2 && time < springs + 0.3 ? Math.sin(time * 20 + i) * 4 : 0;
        for (const [dx, dy, r] of [
          [-34, 6, 38],
          [32, 8, 40],
          [0, -14, 48],
          [2, 24, 40],
        ] as const)
          disc(c, hx + dx + rustle, hy + dy, r, '#2f6b34');
        for (const [dx, dy, r] of [
          [-26, -4, 22],
          [20, -12, 26],
        ] as const)
          disc(c, hx + dx + rustle, hy + dy, r, '#43884a');
      }
      drawFromAbove(pen, on ? x : Math.min(x, 330), 260, 0, { size: 36 });
      if (on && time > springs && time < springs + 1) write(c, '!', x, 178, 78, '#ffe066', { edge: true });
    },
  },
});
