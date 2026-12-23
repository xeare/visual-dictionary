import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Hit stop',
  summary: 'Freezes when it lands',
  meaning:
    'Everything stops for a few frames at the moment of impact, then carries on. Your eye reads the pause as force.',
  ask: 'Add hit stop: freeze everything for about 100 ms at the moment of impact, then continue.',
  right: ['A very short full freeze', 'Lands exactly on contact'],
  wrong: ['Slow motion', 'A freeze on every tiny touch'],
  searches:
    'impact punchy crunchy heavy weight weak hits freeze satisfying juicy juice power smash fighting game feel weightless floaty frame hitlag',
  confusedWith: [
    'on-twos',
    'slow-motion',
    'telegraphing',
    'impact-frame',
    'knockback',
    'held-pose',
    'delayed-health-bar',
    'moving-hold',
    'frozen-solid',
  ],
  order: 20,
  picture: {
    kind: 'motion',
    background: '#a62c1c',
    loop: 2.6,
    still: 0.9,
    frames: [0.5, 0.76, 0.88, 1, 1.2],
    draw({ c, block, floor, mix, clamp }, time, on) {
      const impact = 0.75;
      const freeze = 0.3;
      const frozen = on && time >= impact && time < impact + freeze;
      const t = !on || time < impact ? time : Math.max(impact, time - freeze);
      const since = Math.max(0, t - impact);
      if (frozen) c.translate(Math.sin(time * 150) * 6, 0);
      floor(430);
      c.fillStyle = '#e8a27c';
      for (let i = 0; i < 15; i++) {
        const [column, row] = [i % 3, Math.floor(i / 3)];
        if (!since || since >= 1.45) {
          c.fillRect(538 + column * 44, 162 + row * 54, 40, 50);
          continue;
        }
        const way = i * 2.4;
        const fallen = 170 + row * 54 - since * 150 * Math.abs(Math.cos(way)) + since * since * 620;
        c.save();
        c.translate(560 + column * 42 + since * (150 + 90 * Math.sin(way)), Math.min(416, fallen));
        c.rotate(since * 5 + i);
        c.fillRect(-20, -14, 40, 28);
        c.restore();
      }
      if (on) {
        c.save();
        c.globalAlpha = frozen ? 1 : 0.28;
        c.fillStyle = '#fff6d0';
        c.beginPath();
        for (let i = 0; i < 20; i++) {
          const angle = (i / 20) * Math.PI * 2;
          const reach = i % 2 ? 48 : 138;
          c.lineTo(528 + Math.cos(angle) * reach, 320 + Math.sin(angle) * reach);
        }
        c.fill();
        c.restore();
      }
      const charging = mix(70, 470, (t / impact) ** 2.2);
      const x =
        t < impact
          ? charging
          : t < 1.75
            ? 470 - clamp(since * 3) * 60
            : mix(410, 70, clamp((t - 1.75) / 0.55));
      block(x, 430, { size: 110, stretch: frozen ? 1.12 : 1, lean: frozen ? -0.18 : 0 });
    },
  },
});
