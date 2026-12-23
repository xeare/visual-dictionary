import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';

const shots = [0.3, 0.95, 1.6];
const muzzle: [number, number] = [452, 250];

/** A toy blaster pointing right, with its grip at 0, 0 and the end of its barrel at 172, -37. */
function blaster(c: CanvasRenderingContext2D, [body, dark, tip]: [string, string, string]) {
  const part = (color: string, x: number, y: number, w: number, h: number, r: number) => {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };
  c.save();
  c.transform(1, 0, -0.25, 1, 0, 0);
  part(dark, -20, -20, 38, 72, 12);
  c.restore();
  part(dark, 80, -54, 74, 34, 6);
  part(body, -62, -70, 156, 60, 20);
  part(tip, 142, -64, 30, 54, 10);
  part(dark, -34, -54, 46, 16, 8);
  part(tip, 44, -58, 14, 36, 7);
  part(tip, 66, -58, 14, 36, 7);
}

export default defineWord({
  name: 'Muzzle flash',
  summary: 'Bright burst at the gun tip',
  meaning:
    'A star of light that appears at the end of the barrel for an instant with every shot. It tells the eye that the gun fired and makes the shot look powerful.',
  ask: 'Add a muzzle flash: a bright star at the barrel tip for 2 to 4 frames per shot, turned and scaled differently each time. Do not let it linger or repeat one shape.',
  right: ['Gone almost as soon as you see it', 'A slightly different shape every shot'],
  wrong: [
    'Bullets that just appear',
    'A flame that stays on like a torch',
    'A burst at the target instead of the gun',
  ],
  searches:
    'gun fire flame spark barrel tip star flash weak gun shot explosion light when shooting blaster cannon boring bullets just appear',
  confusedWith: ['hit-flash', 'bloom', 'bullet-tracer'],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#2c2a66',
    loop: 2.3,
    still: 0.33,
    frames: [0.2, 0.33, 0.44, 0.98, 1.2],
    draw({ c }, time, on) {
      const shot = shots.findLast((at) => time >= at) ?? -9;
      const since = time - shot;
      const lit = on && since < 0.1;
      const [x, y] = muzzle;
      const star = (reach: number, color: string, seed: number) => {
        c.fillStyle = color;
        c.beginPath();
        for (let i = 0; i < 22; i++) {
          const angle = (i / 22) * Math.PI * 2 + scatter(seed) * 0.5;
          const forward = 1 + 0.55 * Math.max(0, Math.cos(angle)) ** 3;
          const length = i % 2 ? reach * 0.42 : reach * (0.7 + 0.4 * scatter(seed + i)) * forward;
          c.lineTo(x + 50 + Math.cos(angle) * length, y + Math.sin(angle) * length);
        }
        c.fill();
      };
      if (lit) {
        const glow = c.createRadialGradient(x + 40, y, 20, x + 40, y, 430);
        glow.addColorStop(0, '#ff9a3caa');
        glow.addColorStop(1, '#ff9a3c00');
        c.fillStyle = glow;
        c.fillRect(-900, -400, 3000, 1400);
      }
      // The bullet, the same with and without
      if (since < 0.6) {
        c.fillStyle = '#ffe9a8';
        c.beginPath();
        c.roundRect(x + 20 + since * 1500, y - 13, 62, 26, 13);
        c.fill();
      }
      c.save();
      c.translate(128, 322);
      c.scale(1.9, 1.9);
      blaster(c, lit ? ['#7fe6ff', '#2f7fa8', '#ffc06a'] : ['#3fc1e8', '#1c5f86', '#ff7a3c']);
      c.restore();
      c.strokeStyle = '#f0b428';
      c.lineWidth = 84;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-40, 560);
      c.lineTo(116, 366);
      c.stroke();
      if (lit) {
        star(185, '#ff8a2a', shot * 31);
        star(128, '#ffd84a', shot * 31 + 7);
        star(72, '#ffffff', shot * 31 + 13);
      }
    },
  },
});
