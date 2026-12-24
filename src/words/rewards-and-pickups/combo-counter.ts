import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';
import { enemyRed, rect, write } from '../../pictures/sketch';

export default defineWord({
  name: 'Combo counter',
  summary: 'Hit count that grows and grows',
  meaning:
    'A number shows how many hits you have landed in a row. It jumps with every hit, gets bigger and hotter in color, and vanishes when you wait too long.',
  ask: 'Add a combo counter: count hits in a row, punch the number up in size on each one, warm its color as it grows, and drain a timer bar that ends the combo.',
  right: ['The number jumps on every hit', 'A bar shows how long you have left'],
  wrong: ['A tiny number that never moves', 'It resets with no warning'],
  searches:
    'hits streak multiplier x5 devil may cry style meter fighting game chain hit count keep it going juggling',
  confusedWith: ['combo-chain', 'floating-damage-numbers', 'count-up-numbers'],
  order: 70,
  picture: {
    kind: 'motion',
    background: '#203a63',
    loop: 3.6,
    still: 1.55,
    frames: [0.3, 0.72, 1.12, 1.6, 2.9],
    draw(pen, time, on) {
      const { c, block, floor, clamp } = pen;
      const hits = [0.3, 0.7, 1.1, 1.5, 1.9];
      const landed = hits.filter((at) => time >= at).length;
      const since = landed ? time - hits[landed - 1]! : 9;
      floor(440);
      const jab = Math.exp(-since * 9);
      block(250 + jab * 46, 440, { size: 100, lean: -0.2 * jab });
      block(410 + jab * 20, 440, { size: 100, color: enemyRed, lean: 0.25 * jab });
      if (since < 0.14) drawBurst(pen, 360, 380, 66);
      const left = clamp(1 - since / 1.3);
      if (!on || !landed || !left) return;
      const colors = ['#ffffff', '#ffe97a', '#ffc93c', '#ff9330', '#ff5a3c'];
      c.save();
      c.translate(590, 160);
      c.rotate(-0.08);
      const size = 1 + landed * 0.1 + jab * 0.5;
      c.scale(size, size);
      write(c, `${landed}`, -24, 0, 118, colors[landed - 1], { edge: true });
      write(c, landed > 1 ? 'HITS' : 'HIT', 48, 26, 34, colors[landed - 1], { edge: true });
      c.restore();
      rect(c, 490, 262, 200, 20, '#0d1b33', 10);
      rect(c, 494, 266, 192 * left, 12, colors[landed - 1]!, 6);
    },
  },
});
