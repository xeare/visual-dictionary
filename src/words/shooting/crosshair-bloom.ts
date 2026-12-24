import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';

const shots = Array.from({ length: 9 }, (_, i) => 0.45 + i * 0.13);
const released = 1.55;
const [x, y] = [380, 210];

export default defineWord({
  name: 'Crosshair bloom',
  summary: 'Aim marker spreads while firing',
  meaning:
    'The four arms of the aiming cross move apart as you keep shooting and close again when you stop. The gap shows how far off your shots may land.',
  ask: 'Add crosshair bloom: every shot pushes the crosshair arms apart, up to a limit, and they close within 0.4 seconds after firing stops. Keep every shot inside the gap.',
  right: ['Shots land inside the gap', 'It closes as soon as you stop'],
  wrong: [
    'Shots scatter but the crosshair stays small',
    'A glow around the crosshair (that is bloom)',
    'It never closes again',
  ],
  searches:
    'crosshair gets bigger expanding reticle spread aim cross opens lines move apart inaccurate shooting too fast accuracy halo call of duty',
  confusedWith: ['hitmarker', 'recoil', 'bloom', 'aim-down-sights', 'bullet-spread'],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#23603f',
    loop: 2.7,
    still: 1.5,
    frames: [0.3, 0.75, 1.1, 1.5, 2.15],
    draw({ c, button, ease, clamp }, time, on) {
      const spreadAt = (t: number) => {
        const fired = shots.filter((shot) => shot <= t).length;
        const latest = shots[fired - 1] ?? 0;
        const step = fired && fired - 1 + ease((t - latest) / 0.06);
        return 22 + 118 * (step / shots.length) ** 0.8 * (1 - ease((t - released) / 0.4));
      };
      for (const [reach, color] of [
        [196, '#e2bd7c'],
        [150, '#a8452f'],
        [102, '#e2bd7c'],
        [54, '#a8452f'],
      ] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(x, y, reach, 0, 7);
        c.fill();
      }
      const holes = 1 - clamp((time - 2.35) / 0.25);
      for (const [i, shot] of shots.entries()) {
        if (time < shot) continue;
        const angle = i * 2.4 + 0.5;
        const reach = spreadAt(shot + 0.06) * (0.45 + 0.42 * scatter(i + 3));
        c.globalAlpha = holes;
        c.fillStyle = '#17130f';
        c.beginPath();
        c.arc(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach, 11, 0, 7);
        c.fill();
        c.globalAlpha = 1;
      }
      const gap = on ? spreadAt(time) : 22;
      for (const [width, color] of [
        [32, '#17130f'],
        [18, '#ffffff'],
      ] as const)
        for (let i = 0; i < 4; i++) {
          const [ax, ay] = [Math.cos((i * Math.PI) / 2), Math.sin((i * Math.PI) / 2)];
          c.strokeStyle = color;
          c.lineWidth = width;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(x + ax * gap, y + ay * gap);
          c.lineTo(x + ax * (gap + 46), y + ay * (gap + 46));
          c.stroke();
        }
      button(x, 474, time > shots[0]! - 0.05 && time < released ? 1 : 0);
    },
  },
});
