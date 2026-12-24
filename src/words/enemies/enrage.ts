import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';

const [loop, turns, over, ground, bruteX] = [4, 1.6, 3.55, 452, 470];

/** When each slam lands. */
const calm = [0.7, 1.5, 2.3, 3.1];
const angry = [0.7, 1.95, 2.3, 2.65, 3, 3.35];

export default defineWord({
  name: 'Enrage',
  summary: 'Low health makes it faster, angrier',
  meaning:
    'When an enemy is nearly beaten, or the fight takes too long, it turns red and attacks faster and harder. The end of the fight becomes the most dangerous part.',
  ask: 'Add an enrage: below 25% health, have the enemy roar briefly, turn red with steam, and attack about twice as fast for the rest of the fight. Keep its shape and attacks the same.',
  right: [
    'A short roar marks the change',
    'Red color and steam stay until the end',
    'The same attacks, clearly faster',
  ],
  wrong: [
    'Slowing down or staying the same when nearly dead',
    'Only the numbers change, so nobody notices',
    'A new body and new attacks (that is a boss phase change)',
  ],
  searches:
    'berserk rage mode angry red faster low health furious last stand desperation enemy speeds up boss timer steam boiling',
  confusedWith: ['boss-phase-change', 'aura', 'low-health-warning'],
  order: 69,
  picture: {
    kind: 'motion',
    background: '#1f5a4c',
    loop,
    still: 1.8,
    frames: [0.72, 1.35, 1.8, 2.32, 3.02],
    draw(pen, time, on) {
      const { c, floor, limb, mix, ease, clamp } = pen;
      floor(ground);
      const rage = on ? ease((time - turns) / 0.12) - ease((time - over) / 0.2) : 0;
      const slams = on ? angry : calm;
      const gap = rage > 0.5 ? 0.35 : 0.8;
      const next = slams.find((at) => at > time) ?? 99;
      const last = slams.findLast((at) => at <= time) ?? -9;
      const roar = on && time > turns && time < turns + 0.22;
      // Arms rise before the slam and drop on it
      const lift = roar ? 1 : Math.max(ease(1 - (next - time) / (gap * 0.6)), 1 - ease((time - last) / 0.01));
      const down = next - time < 0.07 ? (next - time) / 0.07 : 1;
      const up = time - last < 0.12 ? 0 : clamp(lift) * down;
      const since = time - last;
      const shake = since < 0.16 ? Math.sin(time * 90) * 6 * (1 - since / 0.16) : 0;
      c.save();
      c.translate(0, shake);
      const body = rage > 0.5 ? '#f0412c' : '#8fa35a';
      const dark = rage > 0.5 ? '#b3261a' : '#677a3a';
      const jitter = rage > 0.5 ? Math.sin(time * 70) * 3 : 0;
      c.save();
      c.translate(bruteX + jitter, ground);
      if (rage > 0)
        for (let i = 0; i < 6; i++) {
          const age = (time * 1.5 + i * 0.17) % 1;
          const side = i % 2 ? 1 : -1;
          c.fillStyle = `rgba(255, 255, 255, ${0.75 * (1 - age) * rage})`;
          c.beginPath();
          c.arc(side * (70 + age * 90), -270 - age * 90, 16 + age * 30, 0, 7);
          c.fill();
        }
      for (const x of [-62, 62])
        limb(
          [
            [x, -60],
            [x, -18],
          ],
          46,
          dark,
        );
      c.fillStyle = body;
      c.beginPath();
      c.roundRect(-112, -272, 224, 222, 64);
      c.fill();
      for (const side of [-1, 1]) {
        const hand: [number, number] = [side * mix(128, 118, up), mix(-26, -372, up)];
        limb([[side * 96, -210], [side * mix(160, 172, up), mix(-130, -270, up)], hand], 44, dark);
        c.fillStyle = body;
        c.beginPath();
        c.arc(...hand, 36, 0, 7);
        c.fill();
      }
      for (const side of [-1, 1]) {
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(side * 42 - 12, -196, 24, 0, 7);
        c.fill();
        c.fillStyle = '#17130f';
        c.beginPath();
        c.arc(side * 42 - 20, -192, rage > 0.5 ? 7 : 11, 0, 7);
        c.fill();
        if (rage > 0.5)
          limb(
            [
              [side * 78 - 12, -236],
              [side * 14 - 12, -208],
            ],
            15,
            '#17130f',
          );
      }
      c.fillStyle = '#17130f';
      c.beginPath();
      c.roundRect(-58, -146, 92, roar ? 66 : rage > 0.5 ? 30 : 12, 8);
      c.fill();
      c.restore();
      if (since < 0.2)
        for (const side of [-1, 1]) drawBurst(pen, bruteX + side * 128, ground - 8, 46 + since * 160);
      if (roar) {
        c.strokeStyle = '#fff';
        c.lineWidth = 9;
        for (const r of [190, 236]) {
          c.beginPath();
          c.arc(bruteX - 10, ground - 130, r + (time - turns) * 260, 2.7, 3.7);
          c.stroke();
        }
      }
      pen.block(110, ground, { size: 88 });
      c.restore();
      const health =
        time < over ? mix(0.48, 0.05, clamp(time / over)) : mix(0.05, 0.48, ease((time - over) / 0.35));
      c.fillStyle = '#0c2620';
      c.beginPath();
      c.roundRect(104, 26, 230, 40, 12);
      c.fill();
      c.fillStyle = '#ffd23c';
      c.fillRect(112, 34, 214 * health, 24);
      c.fillStyle = '#fff';
      c.fillRect(112 + 214 * 0.285, 20, 6, 52);
    },
  },
});
