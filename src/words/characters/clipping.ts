import { defineWord } from '../../dictionary/word';
import { drawFigure, joint } from '../../pictures/figure';

type Point = [number, number];

export default defineWord({
  name: 'Clipping',
  summary: 'Solid things pass through each other',
  meaning:
    'Two things that should be solid go through each other: a leg pokes out through a cape, a sword sinks into a hip, a hand goes into a door.',
  ask: 'Fix the clipping: no meshes may pass through each other. Make the cape collide with the legs and rest on them, keeping a small gap. The "with" picture shows the problem.',
  right: ['After the fix, the cloth bulges over the leg', 'Surfaces touch or rest on each other'],
  wrong: ['A knee or foot sticking out through cloth', 'Weapons or hands sunk into bodies or walls'],
  searches:
    'poking through cape through leg interpenetration intersecting mesh hair through shoulder sword through body goes through wall overlap ghost glitch',
  confusedWith: [
    'cloth',
    'soft-particles',
    'candy-wrapper-twist',
    'tangents',
    'collision-knockback',
    'camera-collision',
    'sprite-sorting-error',
    'tunneling',
  ],
  order: 135,
  picture: {
    kind: 'motion',
    background: '#256a9c',
    loop: 2,
    still: 0.5,
    frames: [0, 0.25, 0.5, 0.75, 1.3],
    draw(pen, time, on) {
      const { c, floor, limb, clamp, mix } = pen;
      const [ground, big] = [484, 1.72];
      floor(ground);
      c.fillStyle = '#fff3';
      for (let i = -3; i < 9; i++) c.fillRect(i * 170 - ((time / 2) * 340 - 340), ground, 8, 22);
      c.save();
      c.translate(450, ground);
      c.scale(big, big);
      // The near leg swings back into the cape and forward again
      const swing = Math.sin((time / 2) * Math.PI * 2);
      const back = clamp(swing);
      const hip: Point = [0, -118 + Math.abs(swing) * 6];
      const near: Point = [mix(8, swing > 0 ? -104 : 66, Math.abs(swing)), -10 - back * 46];
      const far: Point = [mix(-4, swing > 0 ? 62 : -70, Math.abs(swing)), -10 - clamp(-swing) * 26];
      const shoulder: Point = [Math.sin(0.12) * 74, hip[1] - 73];
      const frontHand: Point = [shoulder[0] + 18 + swing * 38, shoulder[1] + 70];
      drawFigure(pen, {
        hip,
        feet: [near, far],
        lean: 0.12,
        hands: [frontHand, [shoulder[0] + 18 - swing * 38, shoulder[1] + 70]],
      });
      // The cape hangs over the back and the near leg. When it is solid, the leg pushes it out.
      const push = on ? 0 : back;
      const sway = Math.sin((time / 2) * Math.PI * 2 - 1) * 5;
      const hem: Point = [-128 - push * 30 + sway, -30 - push * 16];
      const drape = c.createLinearGradient(-110, 0, 10, 0);
      drape.addColorStop(0, '#8f1626');
      drape.addColorStop(0.55, '#e23a3f');
      drape.addColorStop(1, '#b8232f');
      c.fillStyle = drape;
      c.beginPath();
      c.moveTo(shoulder[0] + 20, shoulder[1] - 22);
      c.quadraticCurveTo(shoulder[0] - 34, shoulder[1] - 14, -66 - push * 30, -124 - push * 8);
      c.quadraticCurveTo(-100 - push * 56, -84 - push * 12, ...hem);
      c.quadraticCurveTo(-92 - push * 10, -14, -58, -26);
      c.quadraticCurveTo(-22, -12, 14, -26);
      c.quadraticCurveTo(26, -100, shoulder[0] + 20, shoulder[1] - 22);
      c.fill();
      c.strokeStyle = '#7d1220';
      c.lineWidth = 4;
      c.lineCap = 'round';
      for (const [k, foot] of [
        [0.2, -14],
        [0.5, -56],
        [0.8, -98 - push * 24],
      ] as const) {
        c.beginPath();
        c.moveTo(shoulder[0] - k * 18, shoulder[1] + 26);
        c.quadraticCurveTo(-k * 84 - push * k * 40, -96, foot + sway, -30);
        c.stroke();
      }
      const knee = joint(hip, near, 60, 60, 1);
      if (on && back > 0.3) {
        // The end of the leg comes out through the cloth
        const hole = mix(0.75, 0.12, clamp((back - 0.3) / 0.5));
        const out: Point = [mix(knee[0], near[0], hole), mix(knee[1], near[1], hole)];
        const way = Math.atan2(near[1] - knee[1], near[0] - knee[0]);
        c.fillStyle = '#4a0912';
        c.beginPath();
        c.ellipse(...out, 14, 27, way, 0, 7);
        c.fill();
        limb([out, near], 24, '#ffc93c');
        limb([near, [near[0] - 4, near[1] + 21]], 19, '#ffc93c');
      }
      limb([shoulder, joint(shoulder, frontHand, 46, 46, -1), frontHand], 19, '#f0b428');
      c.restore();
    },
  },
});
