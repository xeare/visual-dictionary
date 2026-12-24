import { defineWord } from '../../dictionary/word';
import { rect, disc, hoop } from '../../pictures/sketch';

export default defineWord({
  name: 'Blink',
  summary: 'Vanishes here, reappears there',
  meaning:
    'A short teleport. The character disappears and is instantly a few steps farther on, without passing through the space between, even past a fence.',
  ask: 'Add a blink: move the player instantly 5 to 6 meters in the chosen direction, pick a free spot, leave a puff behind and a flash on arrival, and let the camera glide over.',
  right: ['Nothing is drawn between start and end', 'A mark at both ends lets the eye follow'],
  wrong: [
    'A very fast run (that is a dash)',
    'No effect at all, so you lose track of yourself',
    'Ending up inside a wall',
  ],
  searches:
    'teleport short range tracer overwatch flash league of legends nightcrawler warp instant dodge dishonored phase',
  confusedWith: ['dash', 'afterimage', 'portal'],
  order: 93,
  picture: {
    kind: 'motion',
    background: '#4d3a7a',
    loop: 2.6,
    still: 1.02,
    frames: [0.4, 0.85, 0.95, 1.1, 2],
    draw({ c, block, ease, mix, clamp }, time, on) {
      const ground = 430;
      rect(c, -900, ground, 3000, 900, '#241a42');
      for (let i = 0; i < 4; i++) rect(c, 336 + i * 30, 210, 13, 220, '#8f80b8', 5);
      rect(c, 326, 250, 124, 13, '#8f80b8', 5);
      rect(c, 326, 370, 124, 13, '#8f80b8', 5);
      const when = 0.9;
      const [from, to] = [210, 570];
      const since = time - when;
      const walk = clamp(time / 0.6);
      if (!on) {
        block(Math.min(288, mix(90, from, walk) + Math.max(0, since) * 250), ground, { size: 96 });
        return;
      }
      if (since < 0) {
        const thin = ease((since + 0.08) / 0.08);
        block(mix(90, from, walk), ground, { size: 96, stretch: 1 + thin * 1.4 });
      } else {
        const fade = clamp(1 - since / 0.55);
        block(from, ground, { size: 96, alpha: 0.4 * fade, color: '#c9b3ff' });
        for (const [x, color] of [
          [from, '#b18cff'],
          [to, '#ffffff'],
        ] as const) {
          for (let i = 0; fade > 0 && i < 12; i++) {
            const a = (i / 12) * 6.283;
            const r = 46 + (1 - fade) * 90;
            disc(c, x + Math.cos(a) * r, ground - 48 + Math.sin(a) * r, 13 * fade, color);
          }
          hoop(c, x, ground - 48, 50 + (1 - fade) * 74, 8 * fade + 0.01, color);
        }
        block(to + Math.max(0, since - 0.5) * 70, ground, {
          size: 96,
          stretch: 1 + 0.9 * Math.exp(-since * 16),
        });
      }
    },
  },
});
