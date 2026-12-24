import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';
import { rect, disc } from '../../pictures/sketch';
import { drawTiles } from '../../pictures/top-down';

export default defineWord({
  name: 'Overheat',
  summary: 'Gun glows red and must cool',
  meaning:
    'Firing heats the weapon instead of using up bullets. When it gets too hot it glows, steams and refuses to fire until it cools, so you learn to fire in short groups.',
  ask: 'Add overheat: each shot adds heat shown on a small bar and by the barrel glowing red; at full heat, vent steam and block firing for about 2 seconds; cool down quickly when not firing.',
  right: ['The barrel itself shows how hot it is', 'Steam and silence when it locks up'],
  wrong: ['The gun stops firing for no visible reason', 'It glows but nothing ever happens'],
  searches:
    'heat gauge minigun too hot cooldown steam venting glowing barrel red hot turret instead of ammo reload star wars',
  confusedWith: ['cooldown-sweep', 'burst-fire', 'emissive'],
  order: 106,
  picture: {
    kind: 'motion',
    background: '#3c4652',
    loop: 4.4,
    still: 2.1,
    frames: [0.3, 1.1, 1.9, 2.5, 3.9],
    draw(pen, time, on) {
      const { c, clamp } = pen;
      drawTiles(pen);
      const locks = 2.1;
      const heat = time < locks ? clamp(time / locks) : clamp(1 - (time - locks - 0.4) / 1.7);
      const firing = !on || time < locks || time > 4.25;
      const beat = time % 0.17;
      const shake = firing ? Math.sin(time * 37) * 2 : 0;
      if (firing)
        for (let i = 0; i < 6; i++) {
          const x = 420 + ((time % 0.17) + i * 0.17) * 520;
          if (time - i * 0.17 > 0) rect(c, x, 246, 50, 14, '#ffe98a', 7);
        }
      if (on && !firing)
        for (let i = 0; i < 9; i++)
          if (time - i * 0.17 < locks)
            rect(c, 420 + (time - locks + i * 0.17) * 520, 246, 50, 14, '#ffe98a', 7);
      c.save();
      c.translate(shake - (firing && beat < 0.06 ? 8 : 0), 0);
      const hot = on ? heat : 0;
      const glow = `rgb(${Math.round(80 + 175 * hot)}, ${Math.round(88 + (hot > 0.6 ? 60 : -10) * hot)}, ${Math.round(100 - 60 * hot)})`;
      if (hot > 0.3) rect(c, 200, 208, 230, 90, `rgba(255, 90, 30, ${(hot - 0.3) * 0.5})`, 40);
      rect(c, 210, 226, 205, 18, glow, 8);
      rect(c, 210, 248, 205, 18, glow, 8);
      rect(c, 210, 270, 205, 18, glow, 8);
      for (const x of [250, 320, 390]) rect(c, x, 220, 16, 74, '#22282f', 4);
      rect(c, 70, 200, 160, 112, '#59646f', 18);
      rect(c, 90, 220, 90, 72, '#3a434c', 10);
      rect(c, 110, 306, 60, 90, '#22282f', 10);
      c.restore();
      if (firing) drawBurst(pen, 440, 254, 42 + Math.sin(time * 9) * 5, '#ffe066');
      if (on && time > locks && time < 3.6)
        for (let i = 0; i < 12; i++) {
          const age = ((time - locks) * 0.9 + i / 12) % 1;
          disc(
            c,
            240 + (i % 4) * 52 + Math.sin(i + age * 4) * 14,
            220 - age * 170,
            14 + age * 26,
            `rgba(240, 245, 250, ${0.55 * (1 - age) * clamp((3.6 - time) / 0.5)})`,
          );
        }
      if (on) {
        rect(c, 90, 430, 420, 40, '#17130f', 12);
        rect(c, 98, 438, 404 * heat, 24, time > locks ? '#ff3b2a' : heat > 0.65 ? '#ff8a2e' : '#ffd24a', 8);
      }
    },
  },
});
