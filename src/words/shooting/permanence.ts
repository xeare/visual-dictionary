import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterPoints, scatter, stances, type Stance } from '../../pictures/fight';

const loop = 3.8;
const shots = [0.3, 0.65, 1];
/** How far along the floor each robot stands, and how near to the viewer. */
const robots: [x: number, near: number][] = [
  [345, 40],
  [468, 0],
  [592, 40],
];
const ground = 440;
/** When the fighter walks on into the next room, which looks just like this one did. */
const [leaves, arrives] = [2.5, 3.75];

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

/** A training robot standing on 0, 0. */
function robot(c: CanvasRenderingContext2D, awake: boolean) {
  const part = (color: string, x: number, y: number, w: number, h: number, r: number) => {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };
  part('#3b4f66', -28, -44, 20, 44, 6);
  part('#3b4f66', 8, -44, 20, 44, 6);
  part('#8fb4d9', -40, -118, 80, 80, 16);
  part('#3b4f66', -18, -98, 34, 40, 8);
  part('#8fb4d9', -32, -178, 64, 54, 16);
  part('#22303f', -26, -164, 40, 24, 10);
  part(awake ? '#ff5a4a' : '#4d5d6e', -20, -159, 14, 14, 7);
}

export default defineWord({
  name: 'Permanence',
  summary: 'The mess stays after the fight',
  meaning:
    'Fallen enemies, empty casings and burn marks stay where they are instead of vanishing. The room shows what you did, so the fight feels like it really happened.',
  ask: 'Add permanence: leave bodies, casings, scorch marks and debris in place for the whole level. If performance suffers, fade out only the oldest, and never while I am looking.',
  right: ['You can read the fight from the floor', 'The mess is still there when you come back'],
  wrong: [
    'Bodies blink and disappear',
    'The room looks untouched after a big fight',
    'So much mess it hides enemies',
  ],
  searches:
    'bodies disappear corpses stay on the ground bullet holes remain mess left behind aftermath debris vanish persistence permanent dead enemies fade away',
  confusedWith: ['shell-ejection', 'decals', 'ragdoll'],
  order: 80,
  picture: {
    kind: 'motion',
    background: '#8a5f24',
    loop,
    still: 1.9,
    frames: [0.2, 0.42, 1.03, 1.55, 2.3],
    draw(pen, time, on) {
      const { c, ease, clamp } = pen;
      const size = 1;
      const part = clamp((time - leaves) / (arrives - leaves));
      const walked = 760 * (part * 0.55 + ease(part) * 0.45);
      const room = (left: number, now: number) => {
        c.save();
        c.translate(left, 0);
        c.fillStyle = '#5c3d16';
        c.fillRect(0, ground - 42, 761, 900);
        c.fillStyle = '#734d1b';
        c.fillRect(0, 60, 16, ground - 102);
        // What each shot leaves behind. Without permanence it is gone moments later.
        const stays = (since: number) => (on ? 1 : 1 - clamp((since - 0.45) / 0.18));
        for (const [i, shot] of shots.entries()) {
          const since = now - shot;
          const [x] = robots[i]!;
          if (since < 0) continue;
          c.save();
          c.globalAlpha = stays(since);
          const [mx, my] = [x + 34, 150 + 70 * scatter(i + 9)];
          drawBurst(pen, mx, my, 50, '#2b1a08aa', 11);
          c.fillStyle = '#1a0f04';
          c.beginPath();
          c.arc(mx, my, 15, 0, 7);
          c.fill();
          c.restore();
        }
        for (const [i, shot] of [...shots.entries()].sort(([a], [b]) => robots[a]![1] - robots[b]![1])) {
          const since = now - shot;
          const [robotX, near] = robots[i]!;
          const fall = clamp(since / 0.38);
          c.save();
          c.globalAlpha = since < 0 ? 1 : stays(since);
          c.translate(robotX - 30 * fall, ground + near - 24 * fall);
          c.rotate((Math.PI / 2) * fall * fall * (1 + 0.12 * Math.sin(fall * Math.PI)));
          c.scale(0.92, 0.92);
          robot(c, since < 0);
          c.restore();
          if (since < 0) continue;
          // Three casings a shot
          for (let j = 0; j < 3; j++) {
            const age = clamp((since - j * 0.04) / 0.5);
            const seed = i * 3 + j;
            c.save();
            c.globalAlpha = stays(since);
            c.translate(
              158 - age * (98 - 190 * scatter(seed + 21)),
              260 - 420 * age + 420 * age * age + age * (206 + 34 * scatter(seed + 40)),
            );
            c.rotate(age * (6 + scatter(seed) * 7));
            c.fillStyle = '#fff0b8';
            c.beginPath();
            c.roundRect(-19, -8, 38, 16, 5);
            c.fill();
            c.fillStyle = '#b8701a';
            c.fillRect(-19, -8, 8, 16);
            c.restore();
          }
          if (since < 0.09) drawBurst(pen, robotX - 30, 305 + near * 0.6, 56, '#ffd84a');
        }
        c.restore();
      };
      room(-760 - walked, leaves);
      room(-walked, Math.min(time, leaves));
      room(760 - walked, 0);
      room(1520 - walked, 0);
      // Four quick running steps into the next room, ending as they began
      const swing = (walked / 760) * Math.PI * 8;
      const aim: Stance = {
        ...stances.guard,
        lean: 0.1,
        feet: [
          [-3 + 37 * Math.cos(swing), 24 * Math.max(0, -Math.sin(swing))],
          [-3 - 37 * Math.cos(swing), 24 * Math.max(0, Math.sin(swing))],
        ],
        hands: [
          [56, -52],
          [78, -44],
        ],
      };
      const x = 84;
      drawFighter(pen, x, ground + 10, aim, { size, sword: 0 });
      const [hx, hy] = fighterPoints(x, ground + 10, aim, { size }).hand;
      c.save();
      c.translate(hx, hy);
      c.scale(0.72, 0.72);
      blaster(c, ['#f0644c', '#7d2a20', '#f6e7c8']);
      const shot = shots.findLast((at) => time >= at) ?? -9;
      if (time - shot < 0.08) drawBurst(pen, 190, -37, 44, '#ffd84a');
      c.restore();
    },
  },
});
