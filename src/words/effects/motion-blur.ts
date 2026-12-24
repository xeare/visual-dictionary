import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Motion blur',
  summary: 'Fast things smear along their path',
  meaning:
    'Something moving fast smears in the direction it travels, and turns sharp again as it slows down.',
  ask: 'Add motion blur: smear moving things along their direction of travel, more the faster they go, and fully sharp when still.',
  right: ['The shape itself is smeared, on both ends', 'Sharp the moment it stops'],
  wrong: ['A sharp shape with a streak behind it (that is a trail)', 'Blur in every direction'],
  searches:
    'smear smeared streaky fast speed blurry blur racing whoosh camera shutter smooth choppy stuttery dash',
  confusedWith: [
    'trail',
    'depth-of-field',
    'smear-frame',
    'afterimage',
    'speed-lines',
    'radial-blur',
    'ghosting',
    'whip-pan',
  ],
  order: 15,
  picture: {
    kind: 'motion',
    background: '#8a2d42',
    loop: 2.6,
    still: 0.7,
    frames: [0.1, 0.5, 0.7, 0.9, 1.35],
    draw({ block, floor, clamp }, time, on) {
      floor(400);
      // Dashes right, rests, dashes back, rests.
      const dash = (from: number, t: number) => 0.5 - Math.cos(clamp((t - from) / 0.8) * Math.PI) / 2;
      const position = (t: number) => 110 + 540 * (dash(0.3, t) - dash(1.6, t));
      const shutter = 0.2;
      const [opens, closes] = [position(time - shutter / 2), position(time + shutter / 2)];
      if (!on || Math.abs(closes - opens) < 2) return block(position(time), 400, { size: 120 });
      // What a shutter left open sees: every position along the way, layered.
      for (let i = 0; i < 40; i++)
        block(position(time + (i / 39 - 0.5) * shutter), 400, { size: 120, alpha: 0.1 });
    },
  },
});
