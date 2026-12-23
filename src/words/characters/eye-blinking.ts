import { defineWord } from '../../dictionary/word';

const loop = 3.6;
const cells = 9;
/** Moments when the eyes are fully shut, unevenly spaced. */
const blinks = [1, 2.6];

/** 0 for open to 1 for shut. */
function shut(time: number) {
  const nearest = Math.min(...blinks.map((moment) => Math.abs(time - moment)));
  const amount = Math.min(1, Math.max(0, 1.25 - nearest / 0.14));
  return amount * amount * (3 - 2 * amount);
}

export default defineWord({
  name: 'Eye blinking',
  summary: 'Eyelids close for a moment',
  meaning:
    'Now and then the eyelids close for an instant and open again. Without it a face stares like a doll, however good the rest looks. The picture blinks more often than a real person would.',
  ask: 'Add eye blinking: close the eyelids fully for about 0.15 seconds, every 4 to 8 seconds at irregular intervals, with an occasional double blink. Do not blink on a fixed beat.',
  right: ['The lids sweep down and up over the eyeball', 'The gaps between blinks vary'],
  wrong: ['A frozen, doll-like stare', 'Eyes that stay shut or half shut, which reads as sleepy'],
  searches:
    'blink eyelids staring dead eyes creepy doll lifeless face stare idle npc uncanny mannequin eyes never close',
  confusedWith: ['morph-targets', 'hit-flash'],
  order: 120,
  picture: {
    kind: 'motion',
    background: '#c26a1f',
    loop,
    still: 1,
    frames: [0.55, 0.89, 1, 1.11, 1.6],
    draw({ c }, time, on) {
      const oval = (x: number, y: number, rx: number, ry: number, color: string) => {
        c.fillStyle = color;
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, 7);
        c.fill();
      };
      const [skin, lid, hair] = ['#f7c69a', '#eaae7f', '#2b4a6e'];
      const sway = Math.sin((time / loop) * Math.PI * 2) * 5;
      c.save();
      c.translate(380 + sway, 0);
      // Hair behind, ears, neck, face
      oval(0, 196, 236, 214, hair);
      c.fillStyle = '#3d9c86';
      c.beginPath();
      c.roundRect(-160, 372, 320, 200, 70);
      c.fill();
      oval(-196, 236, 34, 46, '#dc9565');
      oval(196, 236, 34, 46, '#dc9565');
      c.fillStyle = skin;
      c.beginPath();
      c.ellipse(0, 220, 192, 186, 0, 0, 7);
      c.fill();
      oval(-126, 304, 34, 20, '#f09a78');
      oval(126, 304, 34, 20, '#f09a78');
      for (const side of [-1, 1]) {
        const x = side * 84;
        const eye = () => {
          c.beginPath();
          c.ellipse(x, 226, 58, 66, 0, 0, 7);
        };
        const closed = on ? shut(time) : 0;
        c.save();
        eye();
        c.clip();
        oval(x, 226, 60, 68, '#ffffff');
        oval(x, 232, 39, 46, '#2f8f5b');
        oval(x, 234, 24, 30, '#14110f');
        oval(x + 14, 212, 12, 14, '#ffffff');
        // The upper lid slides down over the eyeball
        const edge = 150 + closed * 112;
        c.fillStyle = lid;
        c.beginPath();
        c.moveTo(x - 70, 100);
        c.lineTo(x - 70, edge);
        c.quadraticCurveTo(x, edge + 26 * (closed * 2 - 1), x + 70, edge);
        c.lineTo(x + 70, 100);
        c.fill();
        if (closed > 0.05) {
          c.strokeStyle = '#3a2016';
          c.lineWidth = 15;
          c.beginPath();
          c.moveTo(x - 70, edge);
          c.quadraticCurveTo(x, edge + 26 * (closed * 2 - 1), x + 70, edge);
          c.stroke();
        }
        c.restore();
        // Upper lashes, and the brow
        c.strokeStyle = '#3a2016';
        c.lineCap = 'round';
        if (closed < 0.5) {
          c.lineWidth = 12;
          c.beginPath();
          c.ellipse(x, 226, 58, 66, 0, Math.PI * 1.12, Math.PI * 1.88);
          c.stroke();
        }
        c.lineWidth = 13;
        c.beginPath();
        c.moveTo(x - 38, 142);
        c.quadraticCurveTo(x, 128, x + 38, 142);
        c.stroke();
      }
      c.lineWidth = 9;
      c.beginPath();
      c.arc(0, 312, 36, 0.35, Math.PI - 0.35);
      c.stroke();
      // Fringe
      c.fillStyle = hair;
      c.beginPath();
      c.moveTo(-204, 210);
      c.quadraticCurveTo(-190, -10, 10, 4);
      c.quadraticCurveTo(206, 6, 204, 210);
      c.quadraticCurveTo(180, 130, 120, 100);
      c.lineTo(100, 122);
      c.quadraticCurveTo(50, 84, 10, 78);
      c.lineTo(-30, 118);
      c.quadraticCurveTo(-60, 100, -80, 96);
      c.lineTo(-120, 134);
      c.quadraticCurveTo(-180, 150, -204, 210);
      c.fill();
      c.restore();
      // One small eye for each moment: open, or shut
      c.fillStyle = '#17130fcc';
      c.fillRect(-900, 440, 3000, 200);
      for (let i = 0; i < cells; i++) {
        const moment = ((i + 0.5) / cells) * loop;
        const closed = on && shut(moment) > 0.9;
        const x = 44 + i * 84;
        const now = Math.floor((time / loop) * cells) === i;
        c.strokeStyle = c.fillStyle = closed ? '#ffc93c' : now ? '#ffffff' : '#ffffff77';
        c.lineWidth = 12;
        c.beginPath();
        if (closed) {
          c.arc(x, 464, 29, 0.35, Math.PI - 0.35);
          c.stroke();
        } else {
          c.ellipse(x, 480, 29, 25, 0, 0, 7);
          c.fill();
          oval(x, 480, 13, 13, '#17130f');
        }
      }
    },
  },
});
