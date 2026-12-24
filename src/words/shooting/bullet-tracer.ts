import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterPoints, scatter, stances, type Stance } from '../../pictures/fight';

const shots = Array.from({ length: 6 }, (_, i) => 0.35 + i * 0.2);
/** Seconds a streak takes to cross the picture. */
const flight = 0.26;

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

const aiming: Stance = {
  ...stances.guard,
  lean: 0.12,
  feet: [
    [40, 0],
    [-46, 0],
  ],
  hands: [
    [60, -50],
    [82, -44],
  ],
};

export default defineWord({
  name: 'Bullet tracer',
  summary: 'Bright streak showing the shot',
  meaning:
    'A thin line of light that races from the gun to where the bullet lands. Bullets are too fast to see, so without it nothing connects the gun to the hit.',
  ask: 'Add bullet tracers: a thin bright streak that flies from the barrel to the hit point in about 0.1 seconds, then vanishes. Do not leave a line hanging in the air.',
  right: ['You can follow each shot with your eyes', 'Thin, straight and gone at once'],
  wrong: [
    'Sparks on the target with nothing in between',
    'A ribbon that stays behind (that is a trail)',
    'A solid beam like a laser',
  ],
  searches:
    'bullet line streak light laser lines from gun shots invisible bullets where did I shoot tracer rounds star wars glowing',
  confusedWith: ['trail', 'muzzle-flash', 'tunneling', 'burst-fire', 'hitscan'],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#3b1f52',
    loop: 2.3,
    still: 0.97,
    frames: [0.25, 0.5, 0.77, 0.97, 2],
    draw(pen, time, on) {
      const { c, floor } = pen;
      const [x, ground, size] = [92, 480, 1.15];
      floor(ground);
      const [hx, hy] = fighterPoints(x, ground, aiming, { size }).hand;
      const [fromX, fromY] = [hx + 198, hy - 43];
      // The dummy the shots hit
      c.fillStyle = '#8a5a34';
      c.fillRect(664, 360, 26, ground - 360);
      c.fillStyle = '#e8a24c';
      c.beginPath();
      c.roundRect(620, 170, 116, 210, 22);
      c.fill();
      c.fillStyle = '#c4542e';
      c.beginPath();
      c.roundRect(620, 230, 116, 34, 0);
      c.roundRect(620, 300, 116, 34, 0);
      c.fill();
      drawFighter(pen, x, ground, aiming, { size, sword: 0 });
      c.save();
      c.translate(hx, hy);
      c.scale(1.15, 1.15);
      blaster(c, ['#5fd08a', '#256b45', '#ffe27a']);
      c.restore();
      c.fillStyle = '#f0b428';
      c.beginPath();
      c.arc(hx - 2, hy + 6, 14, 0, 7);
      c.fill();
      for (const [i, shot] of shots.entries()) {
        const since = time - shot;
        const [toX, toY] = [626, 200 + 140 * scatter(i * 3 + 1)];
        if (since >= 0 && since < 0.06) drawBurst(pen, fromX + 16, fromY, 34, '#ffd84a');
        if (since >= 0.2 && since < 0.34) drawBurst(pen, toX, toY, 44, '#ffd84a');
        if (!on || since < 0.05 || since > flight) continue;
        const at = (part: number): [number, number] => [
          fromX + (toX - fromX) * part,
          fromY + (toY - fromY) * part,
        ];
        const head = Math.min(1, (since / flight) * 1.3);
        const tail = Math.max(0, head - 0.75);
        const [a, b] = [at(tail), at(head)];
        for (const [width, color] of [
          [30, '#ff9a3c'],
          [12, '#fff6d0'],
        ] as const) {
          const fade = c.createLinearGradient(...a, ...b);
          fade.addColorStop(0, `${color}00`);
          fade.addColorStop(0.35, width > 10 ? `${color}aa` : color);
          fade.addColorStop(1, color);
          c.strokeStyle = fade;
          c.lineWidth = width;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(...a);
          c.lineTo(...b);
          c.stroke();
        }
      }
    },
  },
});
