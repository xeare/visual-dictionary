import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Camera kick',
  summary: 'The view jumps one way',
  meaning:
    'On a shot or a heavy blow the whole picture is shoved once in one direction, usually away from the shot, and slides straight back. One push, not a rattle.',
  ask: 'Add a camera kick: on each shot, push the whole view about 10 pixels opposite to the shot, then ease it back within 0.3 seconds; no random shaking.',
  right: ['One push in one clear direction', 'Always returns to where it was'],
  wrong: [
    'Rattling in every direction (that is screen shake)',
    'The view creeping away because it never returns',
  ],
  searches:
    'camera punch view punch directional shake recoil jolt shove knock back gun cannon shot weightless weapon feel nudge screen jumps',
  confusedWith: ['screen-shake', 'camera-punch'],
  order: 32,
  picture: {
    kind: 'motion',
    background: '#10202e',
    loop: 2.2,
    still: 0.58,
    frames: [0.4, 0.53, 0.6, 0.72, 1.2],
    draw({ c, arrow, block, clamp }, time, on) {
      const [left, top, w, h] = [106, 46, 560, 390];
      const [ground, shot] = [top + 312, 0.5];
      const since = time - shot;
      const push = !on || since < 0 ? 0 : clamp(since / 0.035) * Math.exp(-7 * Math.max(0, since - 0.08));
      c.save();
      c.translate(-88 * push, 0);
      c.save();
      c.beginPath();
      c.roundRect(left, top, w, h, 18);
      c.fillStyle = '#2f8fd0';
      c.fill();
      c.clip();
      c.fillStyle = '#ffffff55';
      for (const [x, y, wide] of [
        [230, 92, 120],
        [470, 122, 150],
      ] as const) {
        c.beginPath();
        c.roundRect(x, y, wide, 30, 15);
        c.fill();
      }
      c.fillStyle = '#1f6a9c';
      c.beginPath();
      c.arc(196, ground + 60, 150, 0, 7);
      c.fill();
      c.fillStyle = '#123f5e';
      c.fillRect(0, ground, 760, 200);
      block(262, ground, { size: 84 });
      // The cannon and its ball
      const [mx, my] = [506, ground - 96];
      if (since > 0) {
        c.fillStyle = '#10202e';
        c.beginPath();
        c.arc(mx + 24 + since * 1100, my + since * since * 300, 23, 0, 7);
        c.fill();
      }
      if (since > 0 && since < 0.2) {
        c.fillStyle = '#ffd84a';
        c.beginPath();
        for (let i = 0; i < 16; i++) {
          const reach = (i % 2 ? 26 : 74) * (1 - since * 3);
          c.lineTo(mx + 22 + Math.cos(i * 0.3927) * reach, my + Math.sin(i * 0.3927) * reach);
        }
        c.fill();
      }
      c.save();
      c.translate(390, ground - 72);
      c.rotate(-0.2);
      c.fillStyle = '#2a2f3d';
      c.beginPath();
      c.roundRect(-50, -36, 164, 72, [36, 8, 8, 36]);
      c.fill();
      c.fillRect(96, -44, 28, 88);
      c.restore();
      c.fillStyle = '#8a5230';
      c.beginPath();
      c.arc(386, ground - 42, 42, 0, 7);
      c.fill();
      c.fillStyle = '#d99a5b';
      c.beginPath();
      c.arc(386, ground - 42, 13, 0, 7);
      c.fill();
      c.restore();
      c.strokeStyle = '#fff';
      c.lineWidth = 7;
      c.beginPath();
      c.roundRect(left, top, w, h, 18);
      c.stroke();
      c.restore();
      if (!on) return;
      // Where the picture was, and which way it went
      c.globalAlpha = 0.35 + 0.65 * clamp(push * 2);
      c.strokeStyle = '#ffd84a';
      c.lineWidth = 6;
      c.setLineDash([18, 14]);
      c.beginPath();
      c.roundRect(left, top, w, h, 18);
      c.stroke();
      c.setLineDash([]);
      if (push > 0.08)
        arrow(
          [
            [470, 480],
            [292, 480],
          ],
          18,
        );
      c.globalAlpha = 1;
    },
  },
});
