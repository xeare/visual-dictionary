import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect } from '../../pictures/sketch';

const [across, down] = [44, 36];
/** The cave after each round of the rule, worked out once. */
const rounds = (() => {
  let now = Array.from({ length: across * down }, (_, i) => scatter(i * 1.7 + 4) < 0.48);
  const wall = (x: number, y: number) =>
    x < 1 || y < 1 || x > across - 2 || y > down - 2 || now[y * across + x]!;
  const all = [now];
  for (let round = 0; round < 5; round++) {
    now = now.map((_, i) => {
      const [x, y] = [i % across, Math.floor(i / across)];
      let walls = 0;
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (wall(x + dx, y + dy)) walls++;
      return walls >= 5;
    });
    all.push(now);
  }
  return all;
})();

export default defineWord({
  name: 'Cellular automata caves',
  summary: 'Static settles into smooth caves',
  meaning:
    'Start with random wall and floor tiles, then repeat one rule: a tile becomes wall if most of its neighbors are wall. After a few rounds the static settles into rounded caves.',
  ask: 'Generate the caves with cellular automata: fill 45 percent of tiles with wall, make a tile wall when 5 of the 9 around it are, repeat 5 times, then connect separate caves.',
  right: ['Rounded, natural-looking caverns', 'A few rounds are enough'],
  wrong: [
    'Static, because no smoothing was done',
    'Square rooms with corridors (that is a BSP dungeon)',
    'Sealed pockets nobody can reach',
  ],
  searches:
    'cave generator game of life organic caverns procedural dungeon noise smoothing tiles natural underground roguelike',
  confusedWith: ['random-walk', 'bsp-dungeon', 'perlin-noise'],
  order: 80,
  picture: {
    kind: 'motion',
    background: '#15101f',
    loop: 4.4,
    still: 3.4,
    frames: [0.3, 1, 1.7, 2.4, 3.6],
    draw({ c }, time, on) {
      const round = on ? Math.max(0, Math.min(5, Math.floor((time - 0.1) / 0.7))) : 0;
      for (const [i, wall] of rounds[round]!.entries())
        if (!wall) rect(c, (i % across) * 20 - 60, Math.floor(i / across) * 20 - 100, 21, 21, '#d9a662');
    },
  },
});
