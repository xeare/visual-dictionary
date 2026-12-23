import { defineWord } from '../../dictionary/word';
import { drawBurst, scatter } from '../../pictures/fight';

const shots = Array.from({ length: 8 }, (_, i) => 0.25 + i * 0.21);
const port: [number, number] = [386, 176];
const ground = 440;
const gravity = 2000;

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

/** Where casing `i` is and how far it has turned: thrown up and back, two bounces, then it lies still. */
function casing(i: number, age: number): [x: number, y: number, turn: number] {
  const sideways = -70 - (195 * ((i * 3) % 8)) / 7;
  let up = 620 + 140 * scatter(i * 7 + 3);
  let [x, y, left] = [port[0], port[1], age];
  const floor = ground - 6 + 54 * scatter(i * 11 + 4);
  let turns = 0;
  for (const speed of [1, 0.55, 0.3]) {
    const air = (up + Math.sqrt(up * up + 2 * gravity * (floor - y))) / gravity;
    const t = Math.min(left, air);
    x += sideways * speed * t;
    const height = y - up * t + (gravity * t * t) / 2;
    turns += (t / air) * (speed === 1 ? 2 : 0.5);
    if (left < air) return [x, height, -turns * Math.PI * 2];
    left -= air;
    y = floor;
    up *= 0.38;
  }
  return [x, floor, 0];
}

export default defineWord({
  name: 'Shell ejection',
  summary: 'Empty casings hop out and drop',
  meaning:
    'With every shot a small empty metal case pops out of the gun, spins, bounces on the floor and lies there. It makes the gun feel like a working machine.',
  ask: 'Add shell ejection: every shot throws one brass casing up and back out of the gun, spinning. Let it bounce once or twice and stay. Do not make casings vanish in midair.',
  right: ['One casing for every shot', 'They bounce, then lie on the floor'],
  wrong: [
    'A clean floor after a hundred shots',
    'Casings that sink through the floor',
    'Casings flying forward like bullets',
  ],
  searches:
    'bullet shells brass casings cartridges fall out of gun drop on floor bounce gold tubes empty shell clink reload matrix',
  confusedWith: ['permanence', 'particles', 'disarm'],
  order: 40,
  picture: {
    kind: 'motion',
    background: '#24646b',
    loop: 3.6,
    still: 1.54,
    frames: [0.15, 0.49, 0.91, 1.54, 2.8],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      floor(ground);
      // A stand, so nobody has to hold the gun
      c.fillStyle = '#123b40';
      c.fillRect(416, 290, 30, ground - 290);
      c.beginPath();
      c.roundRect(356, ground - 26, 150, 26, 10);
      c.fill();
      c.save();
      c.translate(410, 290);
      c.scale(1.55, 1.55);
      blaster(c, ['#f0644c', '#7d2a20', '#f6e7c8']);
      const last = shots.findLast((at) => time >= at) ?? -9;
      if (time - last < 0.07) drawBurst(pen, 192, -37, 36, '#ffd84a');
      c.restore();
      if (!on) return;
      const visible = 1 - clamp((time - 3.25) / 0.3);
      for (const [i, shot] of shots.entries()) {
        const age = time - shot;
        if (age < 0) continue;
        const draw = (at: number, alpha: number) => {
          const [x, y, turn] = casing(i, at);
          c.save();
          c.globalAlpha = alpha * visible;
          c.translate(x, y);
          c.rotate(turn);
          c.scale(1.25, 1.25);
          c.fillStyle = '#ffc93c';
          c.beginPath();
          c.roundRect(-29, -13, 58, 26, 6);
          c.fill();
          c.fillStyle = '#a8641a';
          c.fillRect(-29, -13, 10, 26);
          c.fillStyle = '#fff0b4';
          c.fillRect(-14, -8, 38, 6);
          c.restore();
        };
        // Where it just was, while it is in the air
        if (age < 0.75)
          for (const back of [0.13, 0.09, 0.045]) if (age > back) draw(age - back, 0.32 - back * 1.4);
        draw(age, 1);
      }
    },
  },
});
