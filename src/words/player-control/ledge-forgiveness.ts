import { defineWord } from '../../dictionary/word';
import { rect, line, type Point } from '../../pictures/sketch';

export default defineWord({
  name: 'Ledge forgiveness',
  summary: 'Feet just miss, still lands',
  meaning:
    'When a jump ends a few pixels below the top of a platform, the game lifts the character those last pixels onto it. Players feel skilled instead of cheated.',
  ask: 'Add ledge forgiveness: if the feet are less than about 15 percent of body height below a ledge while moving toward it, lift the character smoothly onto it and keep their speed.',
  right: ['A near miss lands without a visible jerk', 'Clear misses still fall'],
  wrong: ['Sliding down the side after almost making it', 'Lifting the player from far below'],
  searches:
    'almost made the jump unfair pixel perfect platform edge snap up lenient platformer celeste missed by a hair',
  confusedWith: ['corner-correction', 'ledge-grab', 'coyote-time'],
  order: 57,
  picture: {
    kind: 'motion',
    background: '#39598c',
    loop: 2.8,
    still: 0.98,
    frames: [0.3, 0.75, 0.92, 1.08, 2],
    draw({ c, block, ease, mix, clamp }, time, on) {
      const [low, top, edge] = [450, 300, 430];
      rect(c, -900, low, 1100, 900, '#16294a');
      rect(c, edge, top, 1200, 900, '#16294a');
      rect(c, edge, top, 1200, 14, '#7dd3ff');
      rect(c, -900, low, 1100, 14, '#7dd3ff');
      const [jumps, touches] = [0.35, 0.9];
      const size = 78;
      const flight = (t: number): Point => {
        const s = t - jumps;
        return s < 0 ? [mix(60, 160, clamp(t / jumps)), low] : [160 + s * 420, low - 720 * s + 860 * s * s];
      };
      let [x, y] = flight(time);
      const [tx, ty] = flight(touches);
      if (time > touches) {
        if (on) {
          const lift = ease((time - touches) / 0.09);
          x = Math.min(700, tx + (time - touches) * 330);
          y = mix(ty, top, lift);
        } else {
          x = edge - size / 2;
          y = ty + 1000 * (time - touches) ** 2 + 60 * (time - touches);
        }
      }
      line(
        c,
        Array.from({ length: 14 }, (_, i): Point => {
          const [px, py] = flight(jumps + i * 0.042);
          return [px, py - 34];
        }),
        6,
        '#ffffff80',
        [2, 16],
      );
      if (time > 0.75) {
        // How little was missing
        rect(c, edge + 8, top, 60, ty - top, on ? '#7dff9a90' : '#ff6a5a90', 3);
      }
      block(x, y, { size });
    },
  },
});
