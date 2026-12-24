import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';

const loop = 4.4;
const [x, y] = [380, 215];

interface Bullet {
  at: number;
  angle: number;
  color: string;
}

const down = Math.PI / 2;
const bullets: Bullet[] = [];
// Two rings
for (const at of [0.2, 0.55])
  for (let i = 0; i < 20; i++)
    bullets.push({ at, angle: down + ((i + (at > 0.3 ? 0 : 0.5)) / 20) * Math.PI * 2, color: '#ff6ad5' });
// Three fans, aimed down
for (const at of [1.45, 1.67, 1.89])
  for (let i = -3.5; i < 4; i++) bullets.push({ at, angle: down + i * 0.21, color: '#ffd84a' });
// A spiral: four shots at a time, each four turned a little further
for (let i = 0; i < 20; i++)
  for (let arm = 0; arm < 4; arm++)
    bullets.push({
      at: 2.35 + i * 0.07,
      angle: (arm / 4) * Math.PI * 2 + i * 0.14 + 0.3,
      color: '#6ae8ff',
    });

export default defineWord({
  name: 'Bullet pattern',
  summary: 'Bullets fly in readable shapes',
  meaning:
    'An enemy fires many slow bullets in a clear shape: a ring, a fan or a spiral. The gaps are regular, so the player can see a way through.',
  ask: 'Fire bullet patterns: evenly spaced rings, fans and spirals with slow, equal-speed bullets and gaps I can fit through. Do not scatter bullets at random angles or speeds.',
  right: ['You can name the shape', 'There is always a gap to slip through'],
  wrong: [
    'A random cloud with no way through',
    'Bullets too fast to read',
    'Bullets that blend into the background',
  ],
  searches:
    'bullet hell shmup danmaku ring spiral fan spread lots of bullets circles boss dodge touhou undertale shapes enemy shooting everywhere',
  confusedWith: ['particles', 'shockwave', 'rotating-laser', 'bullet-spread'],
  order: 110,
  picture: {
    kind: 'motion',
    background: '#1c1240',
    loop,
    still: 3.75,
    frames: [0.35, 1, 2.2, 2.9, 3.75],
    draw({ c }, time, on) {
      for (const [i, bullet] of bullets.entries()) {
        const age = (time - bullet.at + (on ? 0 : 0.25 * (scatter(i + 50) - 0.5)) + loop) % loop;
        const angle = on ? bullet.angle : scatter(i * 3 + 7) * Math.PI * 2;
        const reach = 40 + age * (on ? 215 : 110 + 260 * scatter(i * 7 + 2));
        if (age > 3.2) continue;
        const [bx, by] = [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach];
        c.fillStyle = bullet.color;
        c.beginPath();
        c.arc(bx, by, 14, 0, 7);
        c.fill();
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(bx, by, 7, 0, 7);
        c.fill();
      }
      // The enemy
      c.fillStyle = '#ff5a4a';
      c.beginPath();
      c.arc(x, y, 46, 0, 7);
      c.fill();
      c.beginPath();
      c.moveTo(x - 44, y - 12);
      c.lineTo(x - 40, y - 66);
      c.lineTo(x - 10, y - 42);
      c.lineTo(x + 10, y - 42);
      c.lineTo(x + 40, y - 66);
      c.lineTo(x + 44, y - 12);
      c.fill();
      c.fillStyle = '#17130f';
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(x + side * 30, y - 16);
        c.lineTo(x + side * 7, y - 2);
        c.lineTo(x + side * 10, y + 12);
        c.lineTo(x + side * 28, y + 8);
        c.fill();
      }
    },
  },
});
