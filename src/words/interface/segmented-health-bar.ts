import { defineWord } from '../../dictionary/word';

const [loop, parts, ground] = [3.6, 6, 460];
const hits = [0.6, 1.4, 2.2];

export default defineWord({
  name: 'Segmented health bar',
  summary: 'Health split into countable blocks',
  meaning:
    'The bar is cut into equal blocks, like hearts, and each hit removes whole blocks. You can count exactly how many hits you have left at a glance.',
  ask: 'Use a segmented health bar: split it into 4 to 10 equal blocks with clear gaps, and have each hit empty whole blocks, leaving their dark outlines visible.',
  right: ['You can count the blocks at a glance', 'Empty blocks stay visible as dark slots'],
  wrong: [
    'One long smooth bar with no marks',
    'So many blocks that nobody can count them',
    'A bright chunk that drains late (that is a delayed health bar)',
  ],
  searches:
    'hearts zelda pips chunks ticks hp bar how many hits left lives count blocks cells notches life bar hud',
  confusedWith: [
    'delayed-health-bar',
    'low-health-warning',
    'cooldown-sweep',
    'diegetic-interface',
    'floating-nameplate',
    'stamina-ring',
  ],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#234a63',
    loop,
    still: 1.62,
    frames: [0.3, 0.72, 1.52, 2.32, 2.9],
    draw(pen, time, on) {
      const { c, block, floor, ease, mix } = pen;
      floor(ground);
      const refill = ease((time - 3.1) / 0.35);
      const taken = hits.filter((at) => time >= at).length;
      const left = refill > 0 ? mix(parts - hits.length, parts, refill) : parts - taken;
      const [x, y, w, h, gap] = [70, 70, 620, 104, 14];
      if (on) {
        const one = (w - gap * (parts - 1)) / parts;
        for (let i = 0; i < parts; i++) {
          const at = x + i * (one + gap);
          c.fillStyle = '#0d1f2b';
          c.beginPath();
          c.roundRect(at, y, one, h, 14);
          c.fill();
          const full = Math.min(1, Math.max(0, left - i));
          const lostAt = hits[parts - 1 - i];
          const flash = lostAt !== undefined && time >= lostAt && time < lostAt + 0.16;
          if (!full && !flash) continue;
          c.fillStyle = flash ? '#ffffff' : '#ff5a5a';
          c.beginPath();
          c.roundRect(at + 8, y + 8, flash ? one - 16 : (one - 16) * full, h - 16, 8);
          c.fill();
          if (flash) continue;
          c.fillStyle = '#ffffff40';
          c.fillRect(at + 14, y + 16, Math.max(0, (one - 28) * full), 16);
        }
      } else {
        c.fillStyle = '#0d1f2b';
        c.beginPath();
        c.roundRect(x, y, w, h, 14);
        c.fill();
        c.fillStyle = '#ff5a5a';
        c.beginPath();
        c.roundRect(x + 8, y + 8, (w - 16) * (left / parts), h - 16, 8);
        c.fill();
        c.fillStyle = '#ffffff40';
        c.fillRect(x + 14, y + 16, (w - 28) * (left / parts), 16);
      }
      // A spiked ball swings in for every hit
      const since = Math.min(...hits.map((at) => (time >= at ? time - at : 9)));
      const until = Math.min(...hits.map((at) => (time < at ? at - time : 9)));
      const near = until < 0.4 ? 1 - until / 0.4 : since < 0.35 ? 1 - since / 0.35 : 0;
      const ball = mix(840, 474, near * near);
      c.fillStyle = '#17130f';
      c.beginPath();
      for (let i = 0; i < 20; i++) {
        const way = (i / 20) * Math.PI * 2 + time * 3;
        const r = i % 2 ? 42 : 62;
        c.lineTo(ball + Math.cos(way) * r, 398 + Math.sin(way) * r);
      }
      c.fill();
      const push = since < 0.4 ? Math.sin((since / 0.4) * Math.PI) * 40 : 0;
      block(360 - push, ground, { size: 116, lean: -push / 200 });
    },
  },
});
