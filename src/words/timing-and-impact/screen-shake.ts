import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Screen shake',
  summary: 'The whole view rattles',
  meaning:
    'The camera jolts for a moment after a big impact, then calms down. Everything on screen moves together.',
  ask: 'Add screen shake: jolt the whole camera on impact, strong at first and gone within about a third of a second.',
  right: ['The whole view moves together', 'Strong at first, gone quickly'],
  wrong: ['Only one object shaking', 'Shaking that goes on too long'],
  searches: 'camera shake rumble rattle jolt explosion heavy earthquake impact stomp juice trauma',
  confusedWith: ['hit-stop', 'impact-frame', 'recoil', 'hitmarker', 'camera-punch', 'camera-kick'],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#7a2a4e',
    loop: 1.3,
    still: 0.6,
    frames: [0.45, 0.565, 0.6, 0.64, 1.1],
    draw({ c, block, floor, drop }, time, on) {
      const [x, y, stretch] = drop(time);
      const since = time - 0.55;
      const strength = on && since > 0 ? Math.exp(-7 * since) * 26 : 0;
      const jolt = Math.sin(since * 95) * strength;
      c.save();
      c.translate(jolt, Math.cos(since * 78) * strength);
      c.rotate(jolt * 0.0012);
      c.fillStyle = '#fff2';
      for (const [left, top, wide] of [
        [60, 150, 120],
        [560, 110, 150],
        [610, 290, 110],
        [110, 300, 90],
      ] as const)
        c.fillRect(left, top, wide, 26);
      floor(430);
      c.fillStyle = '#e8a27c';
      c.fillRect(110, 370, 60, 60);
      c.fillRect(600, 350, 80, 80);
      block(x, y, { size: 120, stretch });
      c.restore();
      if (!on) return;
      c.strokeStyle = strength > 2 ? '#ffffffee' : '#ffffff55';
      c.lineWidth = 7;
      c.lineCap = 'round';
      for (const side of [-1, 1])
        for (const inset of [0, 26]) {
          c.beginPath();
          for (let i = 0; i <= 6; i++) c.lineTo(380 + side * (330 - inset) + (i % 2 ? 9 : -9), 190 + i * 24);
          c.stroke();
        }
    },
  },
});
