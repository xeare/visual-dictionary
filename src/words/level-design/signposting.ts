import { defineWord } from '../../dictionary/word';
import { rect, disc, line, shape, write } from '../../pictures/sketch';

export default defineWord({
  name: 'Signposting',
  summary: 'Light and shape mark the way',
  meaning:
    'The scene itself shows where to go or what matters: a lit doorway among dark ones, pipes that point, a color that always means exit. The player feels clever instead of lost.',
  ask: 'Add signposting: make the correct exit stand out with light, contrast and shapes that point at it, and use the same cue for the same meaning everywhere. No arrows or text on the interface.',
  right: ['Your eye lands on the right door first', 'The same cue means the same thing all game long'],
  wrong: [
    'Every door equally bright',
    'Cues that point at a dead end',
    'A floating icon drawn over the world (that is an objective marker)',
  ],
  searches:
    'which door is the exit lit doorway player lost guidance visual cue affordance environmental hint lead the eye level flow',
  confusedWith: ['breadcrumbing', 'climbable-ledge-markings', 'practical-lights'],
  order: 40,
  picture: {
    kind: 'motion',
    background: '#1f2a36',
    loop: 4,
    still: 1.6,
    frames: [0.2, 1, 1.8, 2.6, 3.5],
    draw({ c, block, ease, mix }, time, on) {
      rect(c, -900, 400, 3000, 900, '#141c25');
      const doors = [140, 380, 620];
      if (on) {
        shape(
          c,
          [
            [570, 400],
            [670, 400],
            [760, 700],
            [420, 700],
          ],
          '#ffca6440',
        );
        for (const y of [96, 122])
          line(
            c,
            [
              [-300, y],
              [560, y],
              [620, 150],
            ],
            12,
            '#e8a33c',
          );
      }
      for (const [i, x] of doors.entries()) {
        const lit = on && i === 2;
        rect(c, x - 74, 160, 148, 240, lit ? '#f2b04a' : '#33424f', 8);
        rect(c, x - 56, 178, 112, 222, lit ? '#fff0bf' : '#0d141b', 4);
        if (lit) {
          disc(c, x, 134, 20, '#fff6d8');
          disc(c, x, 134, 40, '#ffd98055');
        }
      }
      const target = on ? 620 : [140, 380, 250][Math.min(2, Math.floor(time / 1.35))]!;
      const start = on ? 60 : [60, 140, 380][Math.min(2, Math.floor(time / 1.35))]!;
      const x = mix(start, target, ease(on ? time / 2.4 : (time % 1.35) / 0.9));
      const inside = on ? ease((time - 2.6) / 0.7) : 0;
      block(x, mix(478, 402, inside), { size: mix(96, 62, inside) });
      if (!on) write(c, '?', x, 340, 60);
    },
  },
});
