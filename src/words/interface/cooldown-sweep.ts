import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';

const [loop, used, ready] = [4, 0.6, 3.2];

export default defineWord({
  name: 'Cooldown sweep',
  summary: 'Shade sweeps off like a clock',
  meaning:
    'After you use an ability, its icon goes dark and the shade clears round like a clock hand. You can see how long is left before you can use it again.',
  ask: 'Add a cooldown sweep: when an ability is used, cover its icon with a dark shade that clears clockwise as it recharges, show the seconds left, and flash the icon once when ready.',
  right: ['The lit part grows clockwise from the top', 'One short flash when it is ready'],
  wrong: [
    'The icon looks ready but nothing happens',
    'Only a number, too small to read in a fight',
    'It fills at uneven speed',
  ],
  searches:
    'ability recharge timer icon skill pie clock dark overlay mmo moba league of legends wow when can i use it again hotbar spell reload',
  confusedWith: [
    'radial-menu',
    'segmented-health-bar',
    'button-states',
    'charge-up',
    'hotbar',
    'quick-time-event',
    'stamina-ring',
    'overheat',
  ],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#1f3d70',
    loop,
    still: 1.7,
    frames: [0.3, 0.67, 1.7, 2.6, 3.24],
    draw(pen, time, on) {
      const { c, ease, clamp } = pen;
      const [x, y, size] = [240, 90, 280];
      const pressed = time > used && time < used + 0.14;
      // The key that uses it
      pen.button(380, 456, pressed ? 1 : 0);
      c.save();
      c.translate(380, y + size / 2);
      const since = time - ready;
      const pop = on && since > 0 && since < 0.3 ? Math.sin((since / 0.3) * Math.PI) * 0.08 : 0;
      c.scale(1 + pop - (pressed ? 0.05 : 0), 1 + pop - (pressed ? 0.05 : 0));
      c.translate(-380, -(y + size / 2));
      c.fillStyle = '#17130f';
      c.beginPath();
      c.roundRect(x - 14, y - 14, size + 28, size + 28, 44);
      c.fill();
      c.beginPath();
      c.roundRect(x, y, size, size, 32);
      c.save();
      c.clip();
      c.fillStyle = '#e8622a';
      c.fillRect(x, y, size, size);
      drawBurst(pen, 380, y + size / 2 + 8, 150, '#ffb52e', 9);
      // A flame
      c.fillStyle = '#fff3b0';
      c.beginPath();
      c.moveTo(384, y + 46);
      c.bezierCurveTo(400, y + 110, 470, y + 130, 452, y + 196);
      c.bezierCurveTo(440, y + 244, 320, y + 244, 308, y + 192);
      c.bezierCurveTo(300, y + 150, 340, y + 150, 338, y + 104);
      c.bezierCurveTo(366, y + 118, 382, y + 86, 384, y + 46);
      c.fill();
      const done = clamp((time - used) / (ready - used));
      if (on && time > used && done < 1) {
        const hand = -Math.PI / 2 + done * Math.PI * 2;
        c.fillStyle = '#0a0f1ed0';
        c.beginPath();
        c.moveTo(380, y + size / 2);
        c.arc(380, y + size / 2, size, hand, Math.PI * 1.5);
        c.fill();
        c.strokeStyle = '#fff';
        c.lineWidth = 7;
        for (const way of [hand, -Math.PI / 2]) {
          c.beginPath();
          c.moveTo(380, y + size / 2);
          c.lineTo(380 + Math.cos(way) * size, y + size / 2 + Math.sin(way) * size);
          c.stroke();
        }
        c.font = '900 116px "Arial Black", system-ui, sans-serif';
        c.textAlign = 'center';
        c.lineJoin = 'round';
        c.lineWidth = 20;
        c.strokeStyle = '#17130f';
        const left = String(Math.ceil((1 - done) * 5));
        c.strokeText(left, 380, y + size / 2 + 41);
        c.fillStyle = '#fff';
        c.fillText(left, 380, y + size / 2 + 41);
      }
      if (on && since > 0 && since < 0.3) {
        c.fillStyle = `rgba(255, 255, 255, ${0.8 * (1 - ease(since / 0.3))})`;
        c.fillRect(x, y, size, size);
      }
      c.restore();
      c.restore();
    },
  },
});
