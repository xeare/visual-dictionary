import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';
import type { Pen } from '../../pictures/picture';

/** Someone seen from above: a round body with a snout and eyes that show which way they face. */
function drawFromAbove(
  { c, limb }: Pen,
  x: number,
  y: number,
  facing: number,
  { size = 40, color = '#ffc93c', alpha = 1, hurt = false, held = 0, swing = 0.5 } = {},
) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  if (alpha === 1) {
    c.fillStyle = '#0004';
    c.beginPath();
    c.arc(size * 0.14, size * 0.24, size * 1.02, 0, 7);
    c.fill();
  }
  c.rotate(facing);
  if (held) {
    c.save();
    c.translate(size * 0.45, size * 0.8);
    c.rotate(swing);
    limb(
      [
        [0, 0],
        [held, 0],
      ],
      size * 0.27,
      '#eef4f7',
    );
    limb(
      [
        [0, 0],
        [1, 0],
      ],
      size * 0.5,
      color,
    );
    c.restore();
  }
  c.fillStyle = color;
  c.beginPath();
  c.arc(0, 0, size, 0.72, -0.72);
  c.lineTo(size * 1.42, 0);
  c.fill();
  for (const side of [-1, 1]) {
    if (hurt) {
      const [ex, ey] = [size * 0.52, side * size * 0.4];
      const r = size * 0.17;
      limb(
        [
          [ex - r, ey - r],
          [ex + r, ey + r],
        ],
        size * 0.1,
        '#17130f',
      );
      limb(
        [
          [ex - r, ey + r],
          [ex + r, ey - r],
        ],
        size * 0.1,
        '#17130f',
      );
      continue;
    }
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(size * 0.5, side * size * 0.4, size * 0.27, 0, 7);
    c.fill();
    c.fillStyle = '#17130f';
    c.beginPath();
    c.arc(size * 0.6, side * size * 0.38, size * 0.15, 0, 7);
    c.fill();
  }
  c.restore();
}

function drawTiles({ c }: Pen) {
  c.fillStyle = '#ffffff0b';
  for (let i = -8; i < 18; i++)
    for (let j = -8; j < 14; j++) if ((i + j) % 2) c.fillRect(i * 76, j * 76 - 6, 76, 76);
}

function drawHealth({ c }: Pen, x: number, y: number, left: number, color: string) {
  c.fillStyle = '#17130f';
  c.beginPath();
  c.roundRect(x - 60, y - 12, 120, 24, 8);
  c.fill();
  c.fillStyle = color;
  c.fillRect(x - 54, y - 6, 108 * Math.max(0, left), 12);
}

const [start, direction] = [{ x: 292, y: 338 }, Math.atan2(-190, 360)];
const [shotEvery, shots, caught] = [0.55, 5, 0.74];
const ends = 3.1;

export default defineWord({
  name: 'Kiting',
  summary: 'Backs away while shooting',
  meaning:
    'Hitting a chaser from a distance while backing away at the same pace, so it follows but never gets close enough to hit back.',
  ask: "Add kiting: a ranged character keeps shooting while backing away, staying just outside the chaser's reach. It should not stand still or simply flee.",
  right: [
    'The gap stays about the same',
    'Shots keep landing during the retreat',
    'The chaser never gets its hit in',
  ],
  wrong: [
    'Standing still until it arrives',
    'Running away without fighting back',
    'Going round the target (that is circle strafing)',
  ],
  searches:
    'hit and run back away while shooting retreat keep distance run backwards chase never catches archer ranged enemy stay out of reach stutter step',
  confusedWith: ['circle-strafing'],
  order: 40,
  picture: {
    kind: 'motion',
    background: '#8f4a16',
    loop: 4,
    still: 1.96,
    frames: [0.2, 0.96, 1.62, 2.27, 2.7],
    draw(pen, time, on) {
      const { c, clamp, ease, mix, limb, arrow } = pen;
      drawTiles(pen);
      const along = (distance: number): [number, number] => [
        start.x + Math.cos(direction) * distance,
        start.y + Math.sin(direction) * distance,
      ];
      const speed = 124;
      const walked = (t: number) => (on ? speed * Math.min(t, ends) : 0);
      const chased = (t: number) => {
        const free = -212 + speed * Math.min(t, ends);
        return on ? free : Math.min(free, -122);
      };
      const back = ease((time - 3.2) / 0.75);
      const player = along(walked(time) * (1 - back));
      const reach = 128;
      // Where they came from
      if (on && time < ends) {
        for (let d = 0; d < walked(time) - 70; d += 62)
          drawFromAbove(pen, ...along(d), direction + Math.PI, { size: 42, alpha: 0.3 });
        arrow([along(walked(time) + 66), along(walked(time) + 112)], 11);
      }
      const fired = (i: number) => 0.12 + i * shotEvery;
      const landed = (i: number) => fired(i) + 0.24;
      const count = on ? shots : 2;
      const hits = Array.from({ length: count }, (_, i) => i).filter((i) => time > landed(i));
      const dead = hits.length === shots;
      const fresh = time > 3.5 ? ease((time - 3.5) / 0.45) : 0;
      const leaving = on ? 1 : 1 - ease((time - 3.1) / 0.3);
      const swings = !on && time > caught && time < 3.1 ? (time - caught) % 0.7 : -1;
      const [cx, cy] = fresh > 0 ? along(mix(-440, -212, fresh)) : along(chased(time) - (1 - leaving) * 330);
      if (!dead || fresh) {
        c.fillStyle = '#ff3a2a2e';
        c.strokeStyle = '#ffb0a0';
        c.lineWidth = 5;
        c.setLineDash([14, 12]);
        c.beginPath();
        c.arc(cx, cy, reach, 0, 7);
        c.fill();
        c.stroke();
        c.setLineDash([]);
        const struck = hits.some((i) => time - landed(i) < 0.12);
        drawFromAbove(pen, cx, cy, direction, {
          size: 60,
          color: struck ? '#ffffff' : '#b45be0',
          held: 74,
          swing: swings >= 0 ? mix(1.4, -0.6, ease(swings / 0.16)) : 1.1,
        });
        drawHealth(pen, cx, cy - 92, fresh ? 1 : 1 - hits.length / shots, '#ff5a4a');
      } else {
        const since = time - landed(shots - 1);
        if (since < 0.35) drawBurst(pen, cx, cy, 50 + since * 200, '#fff6d0', 11);
      }
      for (let i = 0; i < count; i++) {
        const part = (time - fired(i)) / 0.24;
        const [from, to] = [walked(fired(i)) - 60, chased(landed(i)) + 60];
        if (part > 0 && part < 1) {
          const at = mix(from, to, part);
          limb([along(at + 30), along(at)], 19, '#fff3b0');
        }
        if (part >= 1 && part < 1.6) drawBurst(pen, ...along(chased(time) + 56), 46);
      }
      const smashed = swings >= 0.1 && swings < 0.42;
      const knock = smashed ? Math.sin(time * 100) * 7 : 0;
      drawFromAbove(pen, player[0] + knock, player[1], direction + Math.PI, { size: 46, hurt: smashed });
      if (smashed && swings < 0.26) drawBurst(pen, ...along(-38), 56);
      const lost = on || time < caught ? 0 : Math.floor((time - caught - 0.1) / 0.7 + 1);
      drawHealth(
        pen,
        player[0],
        player[1] - 76,
        mix(1 - clamp(lost * 0.3), 1, ease((time - 3.5) / 0.4)),
        '#7dff9a',
      );
    },
  },
});
