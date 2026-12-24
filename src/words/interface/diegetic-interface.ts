import { defineWord } from '../../dictionary/word';

const [loop, ground] = [3.6, 470];
const hits = [0.7, 1.5, 2.3];

export default defineWord({
  name: 'Diegetic interface',
  summary: 'Health shown inside the world itself',
  meaning:
    'Information is part of the world instead of floating on the screen: lights on a suit show health, a counter on the gun shows ammo. It keeps people inside the story.',
  ask: 'Make the interface diegetic: show health as glowing segments on the back of the suit and ammo on the weapon itself, readable at normal camera distance, and remove the matching screen overlays.',
  right: ['The character could see it too', 'Easy to read without stopping'],
  wrong: [
    'Bars and numbers stuck on the screen',
    'Lights too small to read while playing',
    'The same information shown twice',
  ],
  searches:
    'dead space suit health spine lights no hud immersive ui in world ammo counter on gun hologram screen clean screen minimal',
  confusedWith: ['segmented-health-bar', 'emissive', 'hologram'],
  order: 40,
  picture: {
    kind: 'motion',
    background: '#262b38',
    loop,
    still: 1.8,
    frames: [0.3, 1, 1.8, 2.6, 3.4],
    draw(pen, time, on) {
      const { c, floor, limb, ease, mix } = pen;
      // A corridor going away
      c.fillStyle = '#343b4c';
      for (let i = 0; i < 5; i++) {
        const s = 1 - i * 0.17;
        c.fillStyle = i % 2 ? '#2b3140' : '#363e50';
        c.fillRect(380 - 460 * s, 230 - 330 * s, 920 * s, 660 * s);
      }
      c.fillStyle = '#8fa8c8';
      c.fillRect(330, 176, 100, 108);
      floor(ground);
      const refill = ease((time - 3) / 0.3);
      const lost = hits.filter((at) => time >= at).length;
      const left = mix(5 - lost, 5, refill);
      const since = Math.min(...hits.map((at) => (time >= at ? time - at : 9)));
      const jolt = since < 0.3 ? Math.sin(time * 80) * 7 * (1 - since / 0.3) : 0;
      const color = left > 3.5 ? '#46f0d0' : left > 2.5 ? '#ffd23c' : '#ff5a3c';
      const bob = Math.sin((time / loop) * Math.PI * 8) * 4;
      c.save();
      c.translate(380 + jolt, bob);
      // Someone in a heavy suit, seen from behind
      for (const side of [-1, 1]) {
        limb(
          [
            [side * 34, 350],
            [side * 40, 452 - bob],
          ],
          50,
          '#5a6274',
        );
        limb(
          [
            [side * 40, 458 - bob],
            [side * 46, 458 - bob],
          ],
          58,
          '#3e4555',
        );
        limb(
          [
            [side * 82, 214],
            [side * 112, 290],
            [side * 88, 350],
          ],
          42,
          '#5a6274',
        );
      }
      c.fillStyle = '#7b859a';
      c.beginPath();
      c.roundRect(-92, 172, 184, 196, 44);
      c.fill();
      c.fillStyle = '#5a6274';
      c.beginPath();
      c.roundRect(-52, 176, 104, 186, 22);
      c.fill();
      c.fillStyle = '#8d97ac';
      c.beginPath();
      c.arc(0, 122, 58, 0, 7);
      c.fill();
      c.fillStyle = '#5a6274';
      c.fillRect(-58, 128, 116, 14);
      c.fillStyle = '#232836';
      c.beginPath();
      c.roundRect(-28, 188, 56, 164, 14);
      c.fill();
      if (on)
        for (let i = 0; i < 5; i++) {
          const y = 322 - i * 32;
          const lit = left > i + 0.5;
          c.save();
          if (lit) {
            c.shadowColor = color;
            c.shadowBlur = 34;
          }
          c.fillStyle = lit ? color : '#3a4152';
          c.beginPath();
          c.roundRect(-20, y, 40, 22, 7);
          c.fill();
          c.restore();
        }
      c.restore();
      if (since < 0.14) {
        c.fillStyle = '#ffe9a0';
        c.beginPath();
        c.arc(478, 210, 34, 0, 7);
        c.fill();
      }
      if (on) return;
      // The usual overlay
      c.fillStyle = '#0d0f16';
      c.strokeStyle = '#fff';
      c.lineWidth = 5;
      c.beginPath();
      c.roundRect(34, 34, 270, 48, 10);
      c.fill();
      c.stroke();
      c.fillStyle = color;
      c.fillRect(42, 42, 254 * (left / 5), 32);
      c.fillStyle = '#fff';
      c.font = '800 30px "Figtree Variable", system-ui, sans-serif';
      c.fillText(`HP ${Math.round(left * 20)}`, 36, 118);
    },
  },
});
