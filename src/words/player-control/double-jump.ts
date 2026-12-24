import { defineWord } from '../../dictionary/word';

const [low, high, gravity, first, second] = [440, 210, 1300, 660, 640];
const again = 0.62;
const [begins, speed, from, wall] = [0.35, 290, 165, 540];
const lifted = first * again - (gravity * again * again) / 2;
const lands = again + (second + Math.sqrt(second ** 2 - 2 * gravity * (low - high - lifted))) / gravity;

export default defineWord({
  name: 'Double jump',
  summary: 'Jumps again off thin air',
  meaning:
    'Pressing jump a second time in midair gives another push upward, as if stepping on something invisible. It resets when you land.',
  ask: 'Add a double jump: allow one extra jump in midair that resets vertical speed and pushes up again, with a puff under the feet. Give it back only after landing.',
  right: ['The path has a second hump in the air', 'A puff marks the second push', 'Only one extra jump'],
  wrong: [
    'The second press does nothing',
    'Endless jumps, like flying',
    'One jump that gets higher while held (that is variable jump height)',
  ],
  searches:
    'jump twice air jump second jump midair extra jump higher reach platform puff cloud kick off air two jumps',
  confusedWith: [
    'variable-jump-height',
    'wall-jump',
    'air-control',
    'input-buffering',
    'grapple-swing',
    'bounce-pad',
  ],
  order: 65,
  picture: {
    kind: 'motion',
    background: '#a8327a',
    loop: 2.9,
    still: 1.2,
    frames: [0.3, 0.75, 1, 1.25, 1.7],
    draw({ c, block, button, clamp }, time, on) {
      c.fillStyle = '#43102f';
      c.fillRect(-900, low, 1120, 900);
      c.fillRect(wall, high, 1300, 900);
      const at = (t: number): [number, number] => {
        const s = Math.max(0, t - begins);
        const x = from + speed * s;
        if (!on || s < again)
          return [
            Math.min(x, low - first * s + (gravity * s * s) / 2 > high ? wall - 44 : 900),
            low - first * s + (gravity * s * s) / 2,
          ];
        const air = s - again;
        const y = low - lifted - second * air + (gravity * air * air) / 2;
        return s >= lands ? [from + speed * lands, high] : [x, y];
      };
      const path = (a: number, b: number) => {
        c.beginPath();
        for (let s = a; s <= b; s += 0.01) {
          const [x, y] = at(begins + s);
          if (y < 640) c.lineTo(x, y - 42);
        }
        c.stroke();
      };
      c.strokeStyle = '#ffffffc0';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.setLineDash([2, 17]);
      path(0, on ? lands : 1.5);
      c.setLineDash([]);
      const [ax, ay] = at(begins + again);
      const since = time - begins - again;
      // The puff it pushes off from
      if (on && since > 0) {
        const grown = 1 - Math.exp(-since * 7);
        c.save();
        c.globalAlpha = Math.max(0.35, 1 - since * 0.9);
        c.fillStyle = '#ffe3f4';
        for (let i = -3; i <= 3; i++) {
          c.beginPath();
          c.arc(ax + i * 21 * (0.5 + grown), ay + 8 + Math.abs(i) * 3, 21 - Math.abs(i) * 3, 0, 7);
          c.fill();
        }
        c.restore();
      }
      const [x, y] = at(time);
      c.fillStyle = '#ff4a3a';
      for (const [px, py] of [at(begins), [ax, ay]] as [number, number][]) {
        c.beginPath();
        c.arc(px, py - 42, 14, 0, 7);
        if (time > begins + 0.12) c.fill();
      }
      const pushing = on && since > 0 && since < 0.2;
      block(x, y, {
        size: 84,
        stretch: pushing ? 1.25 : 1,
        alpha: clamp(time / 0.12) * clamp((2.9 - time) / 0.2),
        eyes: true,
      });
      const press = time - begins;
      button(110, 486, (press > 0 && press < 0.16) || (since > 0 && since < 0.2) ? 1 : 0);
    },
  },
});
