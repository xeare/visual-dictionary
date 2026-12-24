import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, disc, shape } from '../../pictures/sketch';

export default defineWord({
  name: 'Crusher',
  summary: 'Heavy block slams down in rhythm',
  meaning:
    'A heavy weight that slams down, waits, and slowly rises, over and over. Because the rhythm never changes, you can learn it and run through in time.',
  ask: 'Add a crusher: rise slowly, hang with a small shake for about 0.4 seconds, slam down in about 0.1 seconds with a thud and dust, rest, and repeat on a fixed rhythm.',
  right: ['Slow up, fast down', 'A small shake just before it falls'],
  wrong: ['The same speed both ways', 'A random rhythm that cannot be learned', 'Being crushed by its side'],
  searches: 'thwomp stomper piston press squash smash trap ceiling falls slam timing industrial hazard',
  confusedWith: ['spikes', 'swinging-blade', 'telegraphing', 'pressure-plate'],
  order: 90,
  picture: {
    kind: 'motion',
    background: '#6b4a78',
    loop: 3,
    still: 1.42,
    frames: [0.4, 0.9, 1.3, 1.42, 2.4],
    draw({ c, block, mix, clamp }, time, on) {
      rect(c, -900, 450, 3000, 900, '#2b1a36');
      rect(c, -900, -900, 3000, 960, '#2b1a36');
      const [warns, slams] = [0.9, 1.3];
      const t = time;
      let bottom = 210;
      if (on) {
        if (t > slams) bottom = mix(210, 448, clamp((t - slams) / 0.1) ** 2);
        if (t > 1.8) bottom = mix(448, 210, clamp((t - 1.8) / 1.1));
      }
      const shake = on && t > warns && t < slams ? Math.sin(t * 60) * 4 : 0;
      rect(c, 345 + shake, -300, 70, 300 + bottom - 80, '#9a8aa6');
      for (let y = 70; y < bottom - 110; y += 26) rect(c, 345 + shake, y, 70, 8, '#7a6a88');
      rect(c, 270 + shake, bottom - 120, 220, 120, '#c9bfd2', 8);
      for (let i = 0; i < 6; i++)
        shape(
          c,
          [
            [270 + shake + i * 37, bottom - 22],
            [288 + shake + i * 37, bottom - 22],
            [306 + shake + i * 37, bottom],
            [288 + shake + i * 37, bottom],
          ],
          '#e0b53a',
        );
      if (on && t > 1.4 && t < 2)
        for (let i = 0; i < 12; i++) {
          const age = (t - 1.4) / 0.6;
          const side = i % 2 ? 1 : -1;
          disc(
            c,
            380 + side * (110 + age * 90 * scatter(i)),
            442 - age * 46 * scatter(i + 5),
            20 * (1 - age),
            '#e8dcf0',
          );
        }
      const x = on
        ? t < 1.9
          ? mix(60, 200, clamp(t / 0.5))
          : mix(200, 660, clamp((t - 1.95) / 0.75))
        : mix(60, 660, clamp(t / 2.2));
      block(x, 450, { size: 68 });
    },
  },
});
