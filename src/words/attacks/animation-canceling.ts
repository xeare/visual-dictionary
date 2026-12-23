import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Animation canceling',
  summary: 'Dodge cuts the swing short',
  meaning:
    'The slow recovery part of a move can be interrupted by another action, so you can dodge right after a hit instead of waiting for the swing to finish.',
  ask: 'Allow animation canceling: let dodge, jump or block interrupt the recovery part of an attack, but never the wind-up or the hit itself.',
  right: ['The dodge starts the moment you press', 'The hit itself always lands first'],
  wrong: ['Being stuck until the swing finishes', 'Canceling before the hit, so attacks do nothing'],
  searches:
    "stuck in animation can't move after attack recovery dodge roll cancel responsive combat clunky committed sluggish frames",
  confusedWith: [
    'input-buffering',
    'animation-blending',
    'hit-stop',
    'invincibility-frames',
    'corner-correction',
    'recovery',
    'combo-chain',
    'feint',
  ],
  order: 70,
  picture: {
    kind: 'motion',
    background: '#8a3a34',
    loop: 3,
    still: 1.12,
    frames: [0.3, 0.62, 0.95, 1.2, 2.1],
    draw({ c, block, button, floor, ease, mix, clamp }, time, on) {
      const ground = 330;
      floor(ground);
      // Wind-up, hit, recovery, then the dodge
      const [windUp, hitEnds, recovers, pressed, dodge] = [0.45, 0.7, 1.7, 0.92, 0.45];
      const leaves = on ? pressed + 0.03 : recovers;
      const away = ease((time - leaves) / dodge);
      const x = 380 - 250 * away;
      const spin = away > 0 && away < 1 ? -away * Math.PI * 2 : 0;
      const swing =
        time < windUp
          ? mix(-0.6, -2.3, ease(time / windUp))
          : time < hitEnds
            ? mix(-2.3, 0.75, ease((time - windUp) / (hitEnds - windUp)))
            : mix(0.75, -0.6, ease((time - hitEnds) / (recovers - hitEnds)));
      if (away > 0)
        for (const ghost of [0.25, 0.55]) if (away > ghost) block(380 - 250 * ghost, ground, { alpha: 0.2 });
      c.save();
      c.translate(x, ground - 46);
      c.rotate(spin);
      c.translate(-x, -(ground - 46));
      block(x, ground);
      c.save();
      c.translate(x + 40, ground - 42);
      c.rotate(away > 0 ? -0.6 : swing);
      c.fillStyle = '#eef4f7';
      c.beginPath();
      c.roundRect(10, -9, 150, 18, 9);
      c.fill();
      c.fillStyle = '#4a2a18';
      c.fillRect(6, -22, 12, 44);
      c.restore();
      c.restore();
      if (time > windUp && time < hitEnds + 0.1) {
        c.strokeStyle = '#ffffff99';
        c.lineWidth = 16;
        c.beginPath();
        c.arc(x + 40, ground - 42, 152, -2.2, Math.max(-2.2, swing));
        c.stroke();
      }
      // The attack as a bar: wind-up, hit, recovery
      const bar = (t: number) => 230 + t * 205;
      const parts: [number, number, string][] = [
        [0, windUp, '#f0b428'],
        [windUp, hitEnds, '#ff5a4a'],
        [hitEnds, on ? leaves : recovers, '#8d97a8'],
        [leaves, leaves + dodge, '#5ad1ff'],
      ];
      for (const [from, to, color] of parts) {
        c.fillStyle = color;
        c.fillRect(bar(from), 432, bar(to) - bar(from) - 5, 34);
      }
      c.fillStyle = '#fff';
      c.fillRect(bar(Math.min(time, 2.15)) - 3, 420, 7, 58);
      c.beginPath();
      c.moveTo(bar(pressed), 428);
      c.lineTo(bar(pressed) - 14, 402);
      c.lineTo(bar(pressed) + 14, 402);
      c.fill();
      button(130, 456, time > pressed && time < pressed + 0.3 ? 1 : clamp(0));
    },
  },
});
