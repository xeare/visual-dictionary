import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Anticipation',
  summary: 'Winds up before it goes',
  meaning:
    'A small move the opposite way before the big one: a crouch before a jump, a pull-back before a swing. Without it, actions come from nowhere.',
  ask: 'Add anticipation: a small pull-back in the opposite direction before the main move, then go fast.',
  right: ['A clear wind-up you can read', 'The big move is faster than the wind-up'],
  wrong: ['A pause with no pull-back', 'A wind-up so long it feels laggy'],
  searches:
    'wind up windup weightless no weight weak telegraph prepare crouch charge comes from nowhere power robotic floaty',
  confusedWith: [
    'overshoot',
    'telegraphing',
    'banking',
    'secondary-action',
    'lean',
    'charge-attack',
    'chest-opening-buildup',
  ],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#6d3fa0',
    loop: 2.6,
    still: 0.6,
    frames: [0.1, 0.6, 0.92, 1.12, 1.45],
    draw({ block, floor, arrow, ease, mix }, time, on) {
      floor(410, -900, 1160);
      floor(410, 520, 1200);
      const path = (u: number): [number, number] => [mix(190, 620, u), 410 - 4 * u * (1 - u) * 230];
      arrow(
        Array.from({ length: 16 }, (_, i) => {
          const [x, y] = path((i + 2) / 20);
          return [x, y - 120];
        }),
        10,
      );
      if (on) {
        arrow(
          [
            [176, 468],
            [84, 468],
          ],
          10,
        );
        block(150, 410, { stretch: 0.62, lean: 0.45, alpha: 0.32 });
      }
      const windUp = on ? ease((time - 0.25) / 0.55) : 0;
      const jump = (time - 0.95) / 0.4;
      if (jump < 0) return block(190 - 44 * windUp, 410, { stretch: 1 - 0.38 * windUp, lean: 0.45 * windUp });
      if (jump < 1) return block(...path(jump), on ? { stretch: 1.22, lean: -0.28 * (1 - jump * 2) } : {});
      block(620, 410, { stretch: on ? 1 - 0.3 * Math.exp(-3.6 * (jump - 1)) * Math.cos((jump - 1) * 7) : 1 });
    },
  },
});
