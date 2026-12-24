import { defineWord } from '../../dictionary/word';
import { disc, line, item, type Point, type Item } from '../../pictures/sketch';

const nodes: { at: Point; kind: Item; from?: number; when: number }[] = [
  { at: [380, 450], kind: 'sword', when: 0.4 },
  { at: [230, 320], kind: 'shield', from: 0, when: 1.3 },
  { at: [530, 320], kind: 'potion', from: 0, when: 9 },
  { at: [130, 170], kind: 'key', from: 1, when: 2.2 },
  { at: [320, 170], kind: 'gem', from: 1, when: 3.1 },
  { at: [530, 170], kind: 'apple', from: 2, when: 9 },
  { at: [230, 40], kind: 'sword', from: 3, when: 9 },
];

export default defineWord({
  name: 'Skill tree',
  summary: 'Abilities joined by branching lines',
  meaning:
    'Abilities are laid out like a tree. Buying one unlocks the ones connected to it, so you choose a direction, and can see what lies further along.',
  ask: 'Add a skill tree: nodes joined by lines, with three clear states, bought, available and locked. Light the line up when a skill is bought and show the cost before confirming.',
  right: ['Three states you can tell apart at a glance', 'Lines show what leads to what'],
  wrong: ['A flat list with no order', 'So many nodes that nobody plans ahead'],
  searches:
    'talent tree upgrades unlock abilities perks path of exile branches nodes rpg progression tech tree points',
  confusedWith: ['branching-paths', 'radial-menu'],
  order: 106,
  picture: {
    kind: 'motion',
    background: '#241d3a',
    loop: 4.6,
    still: 3,
    frames: [0.2, 1, 1.9, 2.8, 4],
    draw({ c, ease, mix }, time, on) {
      const spot = (i: number): Point => (on ? nodes[i]!.at : [70 + i * 103, 260]);
      if (on)
        for (const [i, { from, when }] of nodes.entries()) {
          if (from === undefined) continue;
          const [a, b] = [spot(from), spot(i)];
          line(c, [a, b], 14, '#463b66');
          const lit = ease((time - when + 0.35) / 0.35);
          if (lit > 0) line(c, [a, [mix(a[0], b[0], lit), mix(a[1], b[1], lit)]], 14, '#ffd75e');
        }
      for (const [i, { kind, from, when }] of nodes.entries()) {
        const [x, y] = spot(i);
        const owned = time > when;
        const open = !on || from === undefined || time > nodes[from]!.when;
        const pop = owned ? 1 + 0.35 * Math.exp(-(time - when) * 8) : 1;
        disc(c, x, y, 50 * pop, owned ? '#ffd75e' : open ? '#a99bd6' : '#463b66');
        disc(c, x, y, 41 * pop, owned ? '#7a5a1c' : '#312850');
        c.globalAlpha = owned ? 1 : open ? 0.75 : 0.25;
        item(c, kind, x, y, 56);
        c.globalAlpha = 1;
      }
    },
  },
});
