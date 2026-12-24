import { defineWord } from '../../dictionary/word';
const [floorY, tall, wide] = [430, 190, 300];
const hits = 0.5;

/** How far the ball has pressed in: sharply down, out again, then a fading wobble. */
const pressAt = (time: number) => {
  const since = time - hits;
  return since < 0 ? 0 : Math.exp(-2.7 * since) * Math.sin(10.5 * since) * 1.25;
};
/** Height of the top at a point from -1 to 1 across, as a share of the full height. */
const topAt = (across: number, press: number) => 1 - 0.5 * press * Math.exp(-((across / 0.46) ** 2));
const jelly = (press: number) => {
  // What it loses in height it gains in width, so the amount of jelly stays the same
  let average = 0;
  for (let i = 0; i <= 40; i++) average += topAt(i / 20 - 1, press) / 41;
  return (across: number, up: number): [number, number] => {
    const belly = 1 + (1 / average - 1) * (1.5 - 1.5 * (up - 0.45) ** 2 * 1.3);
    const taper = 1 - 0.2 * up;
    return [380 + (across * wide * taper * belly) / 2, floorY - up * tall * topAt(across, press)];
  };
};

export default defineWord({
  name: 'Soft body',
  summary: 'Squishes, wobbles and recovers',
  meaning:
    'An object that dents and bulges when something hits it, then wobbles back to its shape, like jelly, a tire or a stuffed toy.',
  ask: 'Make it a soft body: let it dent where it is hit, bulge out at the sides, wobble for a moment and return to its shape without losing volume.',
  right: ['It bulges out where it is squeezed', 'It wobbles back to its own shape'],
  wrong: ['Staying perfectly rigid', 'Collapsing flat or trembling forever'],
  searches:
    'jelly jello wobble squishy slime bouncy gelatin squash deform rubber blob gummy marshmallow stiff physics',
  confusedWith: [
    'squash-and-stretch',
    'cloth',
    'ragdoll',
    'spring-motion',
    'physics-jitter',
    'liquid-metal',
    'foam-rubber',
    'slime',
  ],
  order: 110,
  picture: {
    kind: 'motion',
    background: '#2b4c7e',
    loop: 3.4,
    still: 0.65,
    frames: [0.3, 0.5, 0.65, 0.92, 2.8],
    draw({ c, floor }, time, on) {
      floor(floorY + 8);
      const press = on ? pressAt(time) : 0;
      const at = jelly(press);
      const steps = Array.from({ length: 25 }, (_, i) => i / 24);
      c.fillStyle = '#ff6b8f';
      c.strokeStyle = '#ff6b8f';
      c.lineWidth = 18;
      c.lineJoin = 'round';
      c.beginPath();
      for (const t of steps) c.lineTo(...at(-1, t));
      for (const t of steps) c.lineTo(...at(t * 2 - 1, 1));
      for (const t of steps) c.lineTo(...at(1, 1 - t));
      c.closePath();
      c.fill();
      c.stroke();
      // Its inner grid shows how it bends
      c.strokeStyle = '#fff6';
      c.lineWidth = 3;
      for (let k = 0; k <= 6; k++) {
        c.beginPath();
        for (const t of steps) c.lineTo(...at(k / 3 - 1, t));
        c.stroke();
        c.beginPath();
        for (const t of steps) c.lineTo(...at(t * 2 - 1, k / 6));
        c.stroke();
      }
      // The ball: falls, is caught and thrown back up, or just stops dead
      const radius = 46;
      const top = floorY - tall - 9 - radius;
      const leaves = hits + Math.PI / 10.5;
      let y: number;
      if (time < hits) y = top - 1100 * (hits - time) * (hits + time);
      else if (!on) y = top;
      else if (time < leaves) y = top + 0.5 * press * tall;
      else y = Math.min(top - 640 * (time - leaves) + 900 * (time - leaves) ** 2, 9999);
      const x = on && time > leaves ? 380 + 330 * (time - leaves) : 380;
      if (on && time > leaves && y > top + 60) y = Math.min(y, floorY + 8 - radius);
      c.fillStyle = '#20262e';
      c.beginPath();
      c.arc(x, y, radius, 0, 7);
      c.fill();
    },
  },
});
