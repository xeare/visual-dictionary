import { defineWord } from '../../dictionary/word';
import { stances, drawFighter } from '../../pictures/fight';
import { rect, disc, hoop, tree, runningStance } from '../../pictures/sketch';

export default defineWord({
  name: 'Stamina ring',
  summary: 'Ring that drains as you run',
  meaning:
    'A small ring next to the character empties while they sprint or climb and fills again when they rest. Being close to the character, it can be read without looking away.',
  ask: 'Add a stamina ring: a small ring beside the character that drains while sprinting, flashes red when nearly empty, refills after a short pause, and hides when full.',
  right: ['It sits right next to the character', 'It disappears when full'],
  wrong: ['A bar in a far corner', 'Always visible even when nothing is used'],
  searches:
    'breath of the wild stamina wheel endurance sprint meter climbing tired running out circle energy gauge',
  confusedWith: ['cooldown-sweep', 'low-health-warning', 'segmented-health-bar'],
  order: 22,
  picture: {
    kind: 'motion',
    background: '#a6cf7a',
    loop: 4.6,
    still: 1.7,
    frames: [0.2, 1, 1.9, 2.8, 3.6],
    draw(pen, time, on) {
      const { c, clamp } = pen;
      const [starts, tired] = [0.3, 2.3];
      const run = Math.min(Math.max(0, time - starts), tired - starts);
      const left = time < tired ? 1 - run / (tired - starts) : clamp((time - tired - 0.5) / 1.4);
      const running = time > starts && time < tired;
      const view = run * 420;
      for (let i = -1; i < 12; i++) disc(c, i * 260 - view * 0.4, 470, 150, '#8dbb62');
      rect(c, -900, 420, 3000, 900, '#5c8a3e');
      for (let i = -1; i < 14; i++) tree(c, i * 230 - view + 90, 424, 170, '#4f8a4a');
      const size = 0.82;
      drawFighter(
        pen,
        350,
        440,
        running
          ? runningStance(run * 2.1)
          : time < starts || left >= 1
            ? stances.guard
            : {
                ...stances.stagger,
                hands: [
                  [34, -70],
                  [10, -74],
                ],
                lean: 0.6 + Math.sin(time * 8) * 0.04,
              },
        { size, sword: 0 },
      );
      if (!on || left >= 1) return;
      const low = left < 0.3 && time < 3.2;
      disc(c, 480, 210, 48, '#17130f90');
      hoop(c, 480, 210, 34, 17, '#17130f');
      hoop(
        c,
        480,
        210,
        34,
        13,
        low ? (Math.sin(time * 12) > 0 ? '#ff4a35' : '#b8281a') : '#5dff7a',
        -Math.PI / 2,
        -Math.PI / 2 + Math.max(0.02, left) * Math.PI * 2,
      );
    },
  },
});
