import { defineWord } from '../../dictionary/word';
import { rect, write, hop, coin, type Point } from '../../pictures/sketch';

export default defineWord({
  name: 'Coin fly-to-counter',
  summary: 'Collected coins fly to the total',
  meaning:
    'When you collect something, its picture flies across the screen into the counter, which bumps as it arrives. You see where the reward went and that it counted.',
  ask: 'Add a coin fly-to-counter: on pickup, send a coin icon along a curve to its counter in about 0.5 seconds, speeding up, then bump the counter and add the amount as each one lands.',
  right: ['The number goes up exactly as each coin lands', 'The counter bumps on every arrival'],
  wrong: ['The total changes before anything arrives', 'Slow coins that block the view'],
  searches:
    'currency animation coins fly to wallet hud collect feedback pickup goes to corner mobile game total bump',
  confusedWith: ['pickup-magnet', 'count-up-numbers', 'loot-fountain'],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#3aa27b',
    loop: 3,
    still: 1.2,
    frames: [0.2, 0.8, 1.2, 1.6, 2.6],
    draw({ c, block, mix, clamp }, time, on) {
      rect(c, -900, 430, 3000, 900, '#1c5f49');
      const spots = [150, 250, 350, 450, 550];
      const x = mix(40, 640, clamp((time - 0.1) / 1.6));
      const taken = (at: number) => 0.1 + ((at - 40) / 600) * 1.6;
      const goal: Point = [560, 62];
      let total = 120;
      let bump = 0;
      const flying: [number, number, number][] = [];
      for (const at of spots) {
        const since = time - taken(at);
        if (since < 0) {
          coin(c, at, 385, 26, Math.cos(time * 4 + at));
          continue;
        }
        const part = since / 0.55;
        if (!on || part >= 1) {
          total += 10;
          if (on) bump = Math.max(bump, 1 - (since - 0.55) / 0.18);
        } else
          for (const back of [0.16, 0.08, 0]) {
            const p = clamp(part - back) ** 1.7;
            const [fx, fy] = hop([at, 385], goal, 60, p);
            flying.push([fx, fy, back ? 0.35 : 1]);
          }
      }
      block(x, 430, { size: 78 });
      c.save();
      c.translate(620, 62);
      c.scale(1 + Math.max(0, bump) * 0.2, 1 + Math.max(0, bump) * 0.2);
      rect(c, -104, -42, 208, 84, '#0f3a2d', 42);
      coin(c, -60, 0, 28);
      write(c, String(total), 24, 3, 50);
      c.restore();
      for (const [fx, fy, alpha] of flying) {
        c.globalAlpha = alpha;
        coin(c, fx, fy, 25);
        c.globalAlpha = 1;
      }
    },
  },
});
