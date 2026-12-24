import { defineWord } from '../../dictionary/word';
import { blendStance, drawFighter, stances, type Stance } from '../../pictures/fight';

const size = 0.84;
const [edge, top, low] = [450, 244, 450];
const reach = (hands: Stance['hands'], feet: Stance['feet'], lean: number): Stance => ({
  ...stances.guard,
  hip: 112,
  lean,
  hands,
  feet,
});
const standing = reach(
  [
    [16, -78],
    [-14, -80],
  ],
  [
    [16, 0],
    [-18, 0],
  ],
  0,
);
const leaping = reach(
  [
    [66, 54],
    [58, 64],
  ],
  [
    [34, 26],
    [-44, 8],
  ],
  0.14,
);
const hanging = reach(
  [
    [0, 0],
    [0, 0],
  ],
  [
    [26, 6],
    [2, -4],
  ],
  0.05,
);
const climbing = reach(
  [
    [0, 0],
    [0, 0],
  ],
  [
    [48, 66],
    [-26, 8],
  ],
  0.6,
);

export default defineWord({
  name: 'Ledge grab',
  summary: 'Catches the edge, pulls up',
  meaning:
    'When a jump falls just short, the character catches the edge with both hands, hangs for a moment and pulls itself up instead of falling.',
  ask: 'Add a ledge grab: when a falling character comes within arm reach of an edge, snap its hands to it, hang, then climb up. Keep the hands locked to the edge until standing.',
  right: ['Hands stay exactly on the edge', 'The body hangs below, then climbs', 'A near miss is saved'],
  wrong: [
    'Falling although the hands reached the edge',
    'Hands floating beside or inside the ledge',
    'Popping straight onto the top without a climb',
  ],
  searches:
    'hang from edge cliffhanger pull up climb up mantle grab platform catch ledge hands parkour tomb raider almost fell',
  confusedWith: [
    'wall-slide',
    'corner-correction',
    'wall-jump',
    'coyote-time',
    'grapple-swing',
    'climbable-ledge-markings',
    'ladder',
    'ledge-forgiveness',
    'mantle',
  ],
  order: 80,
  picture: {
    kind: 'motion',
    background: '#4b3a9e',
    loop: 3.2,
    still: 1.15,
    frames: [0.3, 0.68, 1.1, 1.72, 2.4],
    draw(pen, time, on) {
      const { c, ease, mix, clamp } = pen;
      const [jumps, catches, pulls, stands] = [0.35, 0.9, 1.45, 2.05];
      const hang = [edge - 40, 357] as const;
      const start = [100, low - 112 * size] as const;
      c.fillStyle = '#1b1147';
      c.fillRect(-900, low, 1070, 900);
      c.fillRect(edge, top, 1300, 900);
      c.fillStyle = '#8ee36b';
      c.fillRect(edge, top, 1300, 14);
      c.fillRect(-900, low, 1070, 14);
      const at = (t: number): [number, number] => {
        if (t < jumps) return [start[0], start[1]];
        const part = (t - jumps) / (catches - jumps);
        const flight: [number, number] = [
          mix(start[0], hang[0], Math.min(1, part)),
          mix(start[1], hang[1], part) - 4 * 135 * part * (1 - part),
        ];
        if (t < catches || !on) return flight;
        const sway = 10 * Math.exp(-(t - catches) * 5) * Math.sin((t - catches) * 13);
        const up = ease((t - pulls) / 0.38);
        const across = ease((t - pulls - 0.24) / 0.36);
        const standY = top - 112 * size;
        return [mix(hang[0] + sway, edge + 62, across), mix(hang[1], standY, 0.72 * up + 0.28 * across)];
      };
      c.strokeStyle = '#ffffffa0';
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.setLineDash([2, 17]);
      c.beginPath();
      for (let t = jumps; t < (on ? catches : 1.5); t += 0.01) {
        const [px, py] = at(t);
        c.lineTo(px, py - 30);
      }
      c.stroke();
      c.setLineDash([]);
      const [x, y] = at(time);
      let pose = blendStance(standing, stances.crouch, Math.sin(Math.PI * clamp((time - 0.1) / 0.3)) * 0.8);
      if (time > jumps) pose = blendStance(standing, leaping, ease((time - jumps) / 0.2));
      let hipY = y;
      if (on && time > catches) {
        const [climb, rise] = [ease((time - pulls) / 0.3), ease((time - pulls - 0.32) / 0.28)];
        pose = blendStance(blendStance(hanging, climbing, climb), standing, rise);
        if (time < stands) {
          // Hands pinned to the edge, whatever the body does
          const shoulder = [
            x + Math.sin(pose.lean) * 74 * size,
            y - Math.cos(pose.lean) * 74 * size,
          ] as const;
          const pin = (across: number): [number, number] => [
            (edge + across - shoulder[0]) / size,
            (shoulder[1] - top + 6) / size,
          ];
          const letGo = ease((time - pulls - 0.4) / 0.2);
          pose = blendStance({ ...pose, hands: [pin(16), pin(4)] }, pose, letGo);
        }
      }
      if (time < jumps) hipY = low - pose.hip * size;
      const fade = clamp(time / 0.12) * clamp((3.2 - time) / 0.2);
      drawFighter(pen, x, hipY + pose.hip * size, pose, { size, sword: 0, alpha: fade });
      // The catch
      const since = time - catches;
      if (on && since > 0 && time < pulls + 0.2) {
        c.strokeStyle = '#fff6d0';
        c.lineWidth = 9;
        for (let i = 0; i < 5; i++) {
          const angle = -0.3 - i * 0.62;
          const near = 34 + 10 * clamp(since * 5);
          c.beginPath();
          c.moveTo(edge + 10 + Math.cos(angle) * near, top - 6 + Math.sin(angle) * near);
          c.lineTo(edge + 10 + Math.cos(angle) * (near + 28), top - 6 + Math.sin(angle) * (near + 28));
          c.stroke();
        }
      }
    },
  },
});
