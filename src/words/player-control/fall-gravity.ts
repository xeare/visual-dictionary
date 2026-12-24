import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Fall gravity',
  summary: 'Rises gently, drops hard',
  meaning:
    'Gravity gets stronger once the jump passes its top, so the way down is faster than the way up. The jump feels weighty instead of floaty.',
  ask: 'Increase fall gravity: pull the character down 2 to 3 times harder after the top of the jump, up to a maximum fall speed. Do not let rise and fall mirror each other.',
  right: ['The path is steeper on the way down', 'Lands soon after the top', 'Rising stays unchanged'],
  wrong: [
    'A perfectly even arc that drifts down like a balloon',
    'Falling ever faster until nobody can follow it',
    'Hovering at the top (that is apex hang time)',
  ],
  searches:
    'floaty jump fall multiplier heavy fast fall weightless moon balloon gravity drop slam weight snappy landing asymmetric jump slow falling',
  confusedWith: [
    'apex-hang-time',
    'variable-jump-height',
    'easing',
    'wall-slide',
    'plunging-attack',
    'glide',
  ],
  order: 25,
  picture: {
    kind: 'motion',
    background: '#7d2236',
    loop: 3.9,
    still: 1.14,
    frames: [0.3, 0.62, 0.9, 1.12, 1.35],
    draw({ c, block, floor, arrow, clamp }, time, on) {
      const ground = 450;
      floor(ground);
      // Over to the right, then the same thing back, so the loop closes
      if (time >= 1.95) {
        c.translate(760, 0);
        c.scale(-1, 1);
      }
      const t = time % 1.95;
      const [start, up, top, speed] = [0.1, 0.8, 320, 300];
      const height = (s: number, heavy: boolean) => {
        const past = (s - up) / up;
        return s < 0 ? 0 : Math.max(0, top * (1 - past * past * (heavy && past > 0 ? 3.6 : 1)));
      };
      const at = (s: number, heavy = on): [number, number] => [
        115 + speed * Math.min(1.77, Math.max(0, s)),
        ground - height(s, heavy),
      ];
      const lands = up + (on ? up / Math.sqrt(3.6) : up);
      // Where it is at equal moments: wide gaps are fast
      const dots = (heavy: boolean, until: number, color: string, size: number) => {
        for (let i = 0; i * 0.0533 <= until + 0.001; i++) {
          const s = i * 0.0533;
          const [x, y] = at(s, heavy);
          c.fillStyle = s > up + 0.01 && heavy ? '#ff9d3c' : color;
          c.beginPath();
          c.arc(x, y - 46, s > up + 0.01 && heavy ? size * 1.5 : size, 0, 7);
          c.fill();
        }
      };
      if (on) dots(false, up * 2, '#ffffff30', 5);
      dots(on, lands, '#ffffffc0', 6);
      const s = t - start;
      const [x, y] = at(s);
      const falling = s > up && s < lands;
      const landed = clamp((s - lands) / 0.22);
      const squash = s > lands ? (on ? 0.4 : 0.12) * Math.sin(Math.PI * landed) : 0;
      const pull = s > 0 && s < lands ? (falling && on ? 1 : 0.3) : 0;
      block(x, y, { size: 92, stretch: (falling && on ? 1.25 : 1) - squash });
      // How hard gravity pulls
      if (pull)
        arrow(
          [
            [x + 92, y - 100],
            [x + 92, y - 80 + 110 * pull],
          ],
          6 + 16 * pull,
        );
    },
  },
});
