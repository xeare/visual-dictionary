import { defineWord } from '../../dictionary/word';
import { blendStance, drawFighter, stances, type Stance } from '../../pictures/fight';

const idle: Stance = {
  ...stances.guard,
  hip: 112,
  lean: 0,
  feet: [
    [16, 0],
    [-18, 0],
  ],
  hands: [
    [16, -78],
    [-14, -80],
  ],
};

/** A run, posed from how far the body has gone so the feet keep up with it. */
function running(travelled: number, lean: number): Stance {
  const step = travelled / 46;
  const foot = (turn: number): [number, number] => [Math.cos(turn) * 56, Math.max(0, -Math.sin(turn)) * 46];
  const swing = Math.cos(step);
  return {
    ...idle,
    hip: 104,
    lean,
    feet: [foot(step), foot(step + Math.PI)],
    hands: [
      [18 - swing * 46, -48],
      [18 + swing * 46, -48],
    ],
  };
}

export default defineWord({
  name: 'Acceleration',
  summary: 'Builds up speed, glides to stop',
  meaning:
    'How quickly a character reaches full speed after you push a direction, and how quickly it stops after you let go. Without it, movement switches on and off like a light.',
  ask: 'Give the character acceleration and deceleration: reach full speed in 0.1 to 0.3 seconds, and stop slightly faster after release. Do not switch speed on and off instantly.',
  right: [
    'Speed climbs while the direction is held',
    'It glides on a little after you let go',
    'Leans into the start and back into the stop',
  ],
  wrong: [
    'Full speed on the very first frame',
    'Gliding on so long that it feels like ice',
    'A fixed, planned move that ignores the player (that is easing)',
  ],
  searches:
    'slippery ice sluggish snappy responsive stiff robotic run start stop speed up slow down deceleration friction momentum ramp glide heavy movement',
  confusedWith: ['easing', 'skid-turn', 'dash', 'momentum'],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#8a5a10',
    loop: 3,
    still: 1.98,
    frames: [0.55, 0.85, 1.3, 1.9, 2.4],
    draw(pen, time, on) {
      const { c, floor, clamp, arrow } = pen;
      const [ground, pressed, released, ramp, top] = [320, 0.3, 1.7, 0.6, 400];
      const speed = (t: number) => {
        const rise = (s: number) => (on ? pen.ease(s / ramp) : s > 0 ? 1 : 0);
        return rise(t - pressed) - rise(t - released);
      };
      const covered = (s: number) => {
        if (!on || s <= 0) return Math.max(0, s);
        const part = Math.min(1, s / ramp);
        return ramp * (part ** 3 - part ** 4 / 2) + Math.max(0, s - ramp);
      };
      const at = (t: number) => 100 + top * (covered(t - pressed) - covered(t - released));
      floor(ground);
      // How fast it is going at each place
      const hill = (until: number) => {
        c.beginPath();
        c.moveTo(at(pressed), 496);
        for (let t = pressed + 0.0001; t < until; t += 0.01) c.lineTo(at(t), 496 - 122 * speed(t));
        if (!on) c.lineTo(at(until), 374);
        c.lineTo(at(until), 496);
        c.fill();
      };
      c.fillStyle = '#ffffff33';
      hill(2.5);
      c.fillStyle = '#ffc93c';
      c.save();
      c.globalAlpha = clamp((3 - time) / 0.3);
      if (time > pressed) hill(Math.min(time, 2.5));
      c.restore();
      // Where the direction was held
      c.fillStyle = '#ff5a4a';
      c.fillRect(at(pressed), ground + 14, at(released) - at(pressed), 16);
      const down = time > pressed && time < released;
      c.fillStyle = down ? '#ff5a4a' : '#0006';
      c.beginPath();
      c.roundRect(336, 22, 88, 72, 16);
      c.fill();
      arrow(
        [
          [358, 58],
          [392, 58],
        ],
        9,
      );
      const now = speed(time);
      const lean = on ? 0.32 * now + (time > released ? -0.62 : 0.3) * Math.sin(Math.PI * now) : 0.32;
      const fade = clamp(time / 0.15) * clamp((3 - time) / 0.2);
      const pose = blendStance(idle, running(at(time), lean), clamp(now * 2.5));
      drawFighter(pen, at(time), ground, pose, { size: 0.8, sword: 0, alpha: fade });
    },
  },
});
