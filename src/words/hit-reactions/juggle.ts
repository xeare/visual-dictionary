import { defineWord } from '../../dictionary/word';
import { drawBurst, drawFighter, fighterColors, stanceAt, stances, type Stance } from '../../pictures/fight';

const loaded: Stance = {
  ...stances.crouch,
  hip: 92,
  lean: 0.2,
  hands: [
    [6, -60],
    [30, 10],
  ],
};
const upward: Stance = {
  ...stances.guard,
  hip: 114,
  lean: 0.05,
  hands: [
    [46, 76],
    [-30, -50],
  ],
};
const limp: Stance = {
  ...stances.flying,
  hip: 112,
  lean: -0.35,
  feet: [
    [-44, 22],
    [-14, 10],
  ],
  hands: [
    [-60, -44],
    [-78, -10],
  ],
  turn: 1.3,
};

const [ground, size, gap, first, gravity] = [492, 0.82, 0.55, 0.4, 2900];
const hits = [0, 1, 2, 3].map((i) => first + i * gap);
const hitHeight = 125;
/** Where the target stands at first, and how far each hit carries it. */
const [startX, step] = [190, 125];
const up = hitHeight / gap + (gravity * gap) / 2;
const bump = (gravity * gap) / 2;
const lands = {
  on: hits[3]! + (bump + Math.sqrt(bump * bump + 2 * gravity * hitHeight)) / gravity,
  off: first + (2 * up) / gravity,
};

/** Where the target's hip is. Every hit starts a new hop when `on`; otherwise it falls after the first. */
function flight(time: number, on: boolean): [x: number, height: number] {
  if (time < first) return [startX, 0];
  const last = on ? Math.min(3, Math.floor((time - first) / gap)) : 0;
  const t = Math.min(time, on ? lands.on : lands.off) - hits[last]!;
  const height = (last ? hitHeight : 0) + (last ? bump : up) * t - (gravity * t * t) / 2;
  return [startX + (last + (t / gap) * (last === 3 ? 0.3 : 1)) * step, Math.max(0, height)];
}

export default defineWord({
  name: 'Juggle',
  summary: 'Hit again before they land',
  meaning:
    'After a target is thrown into the air, each new hit bumps it up again, so it cannot land or fight back. Like keeping a ball in the air.',
  ask: 'Allow a juggle: while a target is airborne, let every new hit bump it up a little again, for a limited number of hits. Do not let it fall straight through the hits.',
  right: [
    'Every hit gives a new small hop',
    'Target stays in reach of the attacker',
    'It ends after a few hits',
  ],
  wrong: [
    'The target drops to the floor during the follow-up hits',
    'Endless hits nobody can escape',
    'One single hit upward (that is a launch)',
  ],
  searches:
    'air combo juggling keep in the air keepy uppy ball multiple hits midair falling through hits tekken devil may cry combo airborne follow-up',
  confusedWith: ['launch', 'tumble', 'ground-bounce'],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#2d2a7a',
    loop: 3.6,
    still: 2.24,
    frames: [0.42, 0.7, 1.12, 1.68, 2.24],
    draw(pen, time, on) {
      const { c, floor, clamp } = pen;
      floor(ground);
      const fade = clamp((time - 3.2) / 0.4);
      const [x, height] = flight(time, on);
      const land = on ? lands.on : lands.off;
      const purple = { facing: -1, size, colors: fighterColors.purple, sword: 0 } as const;
      const middle = 112 * size;
      c.fillStyle = '#0005';
      c.beginPath();
      c.ellipse(x, ground + 10, 52, 8, 0, 0, 7);
      c.fill();
      // The path so far, with a mark for every hit
      c.globalAlpha = 0.75 * (1 - fade);
      c.strokeStyle = '#fff';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.setLineDash([1, 17]);
      c.beginPath();
      for (let t = first; t < Math.min(time, land); t += 0.01) {
        const [px, ph] = flight(t, on);
        c.lineTo(px, ground - ph - middle);
      }
      c.stroke();
      c.setLineDash([]);
      hits.forEach((hit, i) => {
        if (time < hit || (!on && i)) return;
        const [hx, hh] = flight(hit, on);
        const fresh = clamp(1 - (time - hit) / 0.2);
        c.globalAlpha = (0.85 + 0.15 * fresh) * (1 - fade);
        drawBurst(pen, hx - 14, ground - hh - middle + (i ? 26 : -6), 38 + 34 * fresh);
      });
      c.globalAlpha = 1;
      const punches: [number, Stance, 'fast'?][] = [[0, stances.guard]];
      for (const hit of hits)
        punches.push([hit - 0.12, loaded], [hit + 0.02, upward, 'fast'], [hit + 0.2, upward]);
      punches.push([3.1, stances.guard]);
      // Follows underneath, one step per hit
      let walked = 0;
      for (const hit of hits.slice(1)) walked += pen.ease((time - hit + 0.4) / 0.36) * step;
      const attackerX = 98 + walked;
      drawFighter(pen, attackerX * (1 - fade) + 98 * fade, ground, stanceAt(punches, time), {
        size,
        sword: 0,
      });

      const target = stanceAt(
        [
          [first, stances.guard],
          [first + 0.14, limp, 'fast'],
          [land - 0.1, limp],
          [land, stances.down, 'fast'],
        ],
        time,
      );
      const rock =
        height > 0 && time > first + 0.2 ? Math.sin((time - first) * (Math.PI / gap) * 2) * 0.22 : 0;
      drawFighter(
        pen,
        x,
        ground - height,
        { ...target, turn: target.turn + rock },
        { ...purple, hurt: time > first, alpha: 1 - fade },
      );
      if (fade) drawFighter(pen, startX, ground, stances.guard, { ...purple, alpha: fade });
    },
  },
});
