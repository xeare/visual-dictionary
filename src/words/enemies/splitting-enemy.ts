import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';
import { rect, disc, hop } from '../../pictures/sketch';

export default defineWord({
  name: 'Splitting enemy',
  summary: 'Breaks into smaller copies when beaten',
  meaning:
    'When you defeat it, it bursts into two or more smaller ones that keep fighting. Hitting the big one at the wrong moment makes things worse before they get better.',
  ask: 'Add a splitting enemy: on defeat, spawn 2 smaller copies at about 60 percent size that hop apart, with less health but more speed, for two generations at most, unhurt for the first 0.3 seconds.',
  right: ['The small ones clearly come out of the big one', 'Each generation is smaller and quicker'],
  wrong: ['Small ones appearing somewhere else', 'Splitting forever'],
  searches:
    'slime splits in two minecraft asteroids divide smaller blobs duplicate on death multiply jelly hydra',
  confusedWith: ['boss-phase-change', 'fracture', 'summoner'],
  order: 66,
  picture: {
    kind: 'motion',
    background: '#7ea8d6',
    loop: 4,
    still: 1.15,
    frames: [0.4, 0.95, 1.2, 2.35, 3.2],
    draw(pen, time, on) {
      const { c, block } = pen;
      const ground = 440;
      rect(c, -900, ground, 3000, 900, '#35527a');
      const [first, second] = [0.8, 2.1];
      const green = '#62d06a';
      const wobble = (seed: number) => 1 + Math.sin(time * 7 + seed) * 0.07;
      if (time < first) block(380, ground, { size: 210, color: green, stretch: 0.8 * wobble(0) });
      else if (!on) {
        const gone = (time - first) / 0.4;
        if (gone < 1)
          for (let i = 0; i < 12; i++)
            disc(
              c,
              380 + Math.cos(i * 0.52) * (60 + gone * 130),
              360 + Math.sin(i * 0.52) * (60 + gone * 110),
              20 * (1 - gone),
              green,
            );
      } else {
        // A faint trace of the big one it came from
        if (time < second) block(380, ground, { size: 210, color: green, stretch: 0.8, alpha: 0.2 });
        for (const side of [-1, 1]) {
          const [mx, my] = hop([380, ground - 40], [380 + side * 170, ground], 130, (time - first) / 0.5);
          if (time < second) block(mx, my, { size: 125, color: green, stretch: 0.85 * wobble(side) });
          else
            for (const way of [-1, 1]) {
              const [x, y] = hop([mx, ground - 20], [mx + way * 86, ground], 100, (time - second) / 0.42);
              const hops =
                time > second + 0.5 ? Math.abs(Math.sin((time - second) * 6 + way + side)) * 26 : 0;
              block(x, y - hops, { size: 72, color: green, stretch: 0.9 * wobble(way + side * 2) });
            }
        }
      }
      for (const [when, xs, y] of [
        [first, [380], 350],
        [second, on ? [210, 550] : [], 380],
      ] as const)
        if (time > when - 0.05 && time < when + 0.16) for (const x of xs) drawBurst(pen, x, y, 100, '#fff');
    },
  },
});
