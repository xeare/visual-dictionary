import { defineWord } from '../../dictionary/word';
import { rect, disc, shape, chest, item } from '../../pictures/sketch';

export default defineWord({
  name: 'Chest opening buildup',
  summary: 'Shakes and glows before it opens',
  meaning:
    'The chest does not just open. It rattles, light leaks from the cracks, everything holds still for a moment, and only then it bursts open. The waiting is what makes the prize exciting.',
  ask: 'Add a chest opening buildup: shake harder and harder for 1 to 2 seconds while light leaks from the lid, pause briefly, then burst open with rays. Let players skip it.',
  right: ['The shaking grows, then stops for an instant', 'Light hints at what is inside'],
  wrong: ['It pops open with no wait', 'A long show that cannot be skipped'],
  searches:
    'loot box anticipation suspense opening animation rattle glow reveal treasure exciting overwatch gacha drumroll zelda',
  confusedWith: ['anticipation', 'charge-up', 'card-flip-reveal'],
  order: 40,
  picture: {
    kind: 'motion',
    background: '#2d1b3d',
    loop: 3.6,
    still: 1.3,
    frames: [0.2, 0.9, 1.5, 1.95, 2.8],
    draw({ c, ease, mix, clamp }, time, on) {
      const [ground, opens] = [430, on ? 1.75 : 0.3];
      rect(c, -900, ground - 30, 3000, 900, '#1b0f27');
      const build = on ? clamp((time - 0.2) / 1.3) : 0;
      const still = time > 1.55 && time < opens;
      const rattle = time < opens && !still ? build * build : 0;
      const open = ease((time - opens) / 0.12);
      if (open > 0)
        for (let i = 0; on && i < 11; i++) {
          const a = -Math.PI / 2 + (i - 5) * 0.27 + Math.sin(time) * 0.05;
          shape(
            c,
            [
              [380, ground - 90],
              [380 + Math.cos(a - 0.06) * 620, ground - 90 + Math.sin(a - 0.06) * 620],
              [380 + Math.cos(a + 0.06) * 620, ground - 90 + Math.sin(a + 0.06) * 620],
            ],
            '#ffd45e4d',
          );
        }
      if (build > 0 && !open)
        for (const [r, a] of [
          [260, 0.1],
          [190, 0.16],
          [130, 0.24],
        ] as const) {
          c.globalAlpha = a * build * 2;
          disc(c, 380, ground - 90, r * (0.6 + build * 0.5), '#ffcf5a');
          c.globalAlpha = 1;
        }
      c.save();
      c.translate(380 + Math.sin(time * 55) * 13 * rattle, ground);
      c.rotate(Math.sin(time * 47) * 0.09 * rattle);
      chest(c, 0, 0, 230, open + rattle * 0.09 + (still ? 0.12 : 0));
      if (build > 0.15 && !open) rect(c, -108, -140 - build * 10, 216, 8 + build * 14, '#fff3b8', 5);
      c.restore();
      if (open > 0) item(c, 'gem', 380, mix(ground - 100, 170, ease((time - opens) / 0.4)), 130);
    },
  },
});
