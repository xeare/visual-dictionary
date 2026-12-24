import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';

export default defineWord({
  name: 'Energy beam',
  summary: 'White-hot core, soft colored edge',
  meaning:
    'A steady, straight bar of light joins a source to what it hits. A white core, a colored glow around it and pulses running along it make it look powerful instead of like a painted stripe.',
  ask: 'Add an energy beam: a straight continuous bar with a thin white core, a softer colored glow around it, pulses running along it and a bright spot where it hits, not a flat stripe.',
  right: [
    'White in the middle, color at the edges',
    'Something moves along it',
    'A bright spot where it lands',
  ],
  wrong: [
    'A flat bar of one color',
    'A jagged, jumping line (that is a lightning arc)',
    'Shafts of sunlight (those are god rays)',
  ],
  searches:
    'laser ray death ray lightsaber tractor beam continuous shot plasma turret cannon light line straight glow sci-fi boss attack',
  confusedWith: [
    'lightning-arc',
    'god-rays',
    'bloom',
    'charge-up',
    'sword-beam',
    'rotating-laser',
    'laser-sight',
    'piercing-shot',
  ],
  order: 123,
  picture: {
    kind: 'motion',
    background: '#4d1a1f',
    loop: 3,
    still: 1.2,
    frames: [0.2, 0.46, 1.2, 1.9, 2.55],
    draw({ c, floor, clamp, ease }, time, on) {
      const y = 226;
      const [from, to] = [186, 590];
      floor(440);
      const power = clamp((time - 0.4) / 0.08) * (1 - ease((time - 2.4) / 0.3));
      const reach = from + (to - from) * clamp((time - 0.4) / 0.14);
      // The boulder it hits
      c.fillStyle = '#6f7486';
      c.beginPath();
      for (const [bx, by] of [
        [606, 440],
        [572, 330],
        [588, 226],
        [636, 150],
        [716, 138],
        [770, 200],
        [790, 320],
        [776, 440],
      ] as const)
        c.lineTo(bx, by);
      c.fill();
      c.fillStyle = '#8f95a8';
      c.beginPath();
      for (const [bx, by] of [
        [588, 226],
        [636, 150],
        [716, 138],
        [680, 214],
      ] as const)
        c.lineTo(bx, by);
      c.fill();
      // The tower that fires it
      c.fillStyle = '#2b2f45';
      c.beginPath();
      for (const [bx, by] of [
        [52, 440],
        [92, 270],
        [152, 270],
        [192, 440],
      ] as const)
        c.lineTo(bx, by);
      c.fill();
      c.fillStyle = '#454b6b';
      c.fillRect(74, 258, 96, 26);
      c.fillStyle = '#5ff0ff';
      c.beginPath();
      for (const [bx, by] of [
        [122, 154],
        [188, 226],
        [122, 262],
        [62, 226],
      ] as const)
        c.lineTo(bx, by);
      c.fill();
      c.fillStyle = '#c4fbff';
      c.beginPath();
      for (const [bx, by] of [
        [122, 154],
        [188, 226],
        [122, 226],
      ] as const)
        c.lineTo(bx, by);
      c.fill();
      if (power <= 0) return;
      if (!on) {
        c.fillStyle = '#22b8e0';
        c.fillRect(from - 8, y - 34 * power, reach - from + 8, 68 * power);
        return;
      }
      const swell = 1 + 0.07 * Math.sin((time * Math.PI * 2) / 0.5);
      const band = (half: number, stops: [number, string][]) => {
        const across = c.createLinearGradient(0, y - half, 0, y + half);
        for (const [at, color] of stops) {
          across.addColorStop(0.5 - at / 2, color);
          across.addColorStop(0.5 + at / 2, color);
        }
        c.fillStyle = across;
        c.fillRect(from - 8, y - half, reach - from + 8, half * 2);
      };
      // The glow widens out of the crystal instead of starting as a hard edge.
      c.save();
      c.beginPath();
      for (const [bx, by] of [
        [from - 30, -14],
        [from + 24, -70],
        [from + 90, -108],
        [900, -108],
        [900, 108],
        [from + 90, 108],
        [from + 24, 70],
        [from - 30, 14],
      ] as const)
        c.lineTo(bx, y + by);
      c.clip();
      band(104 * power * swell, [
        [1, 'rgba(30, 170, 255, 0)'],
        [0.5, 'rgba(40, 190, 255, 0.45)'],
        [0.05, 'rgba(90, 225, 255, 0.95)'],
      ]);
      c.restore();
      c.fillStyle = '#4fdcff';
      c.fillRect(from - 8, y - 31 * power * swell, reach - from + 8, 62 * power * swell);
      // Pulses running from the tower to the boulder
      c.save();
      c.beginPath();
      c.rect(from - 8, y - 60, reach - from + 8, 120);
      c.clip();
      for (let i = 0; i < 5; i++) {
        const x = from - 100 + ((time * 300 + i * 126) % 630);
        c.fillStyle = 'rgba(225, 253, 255, 0.85)';
        c.beginPath();
        c.ellipse(x, y, 52, 30 * power, 0, 0, 7);
        c.fill();
      }
      c.restore();
      c.fillStyle = '#ffffff';
      c.fillRect(from - 8, y - 14 * power, reach - from + 8, 28 * power);
      const spot = (x: number, r: number) => {
        const light = c.createRadialGradient(x, y, 0, x, y, r);
        light.addColorStop(0, '#ffffff');
        light.addColorStop(0.3, 'rgba(170, 245, 255, 0.95)');
        light.addColorStop(1, 'rgba(40, 180, 255, 0)');
        c.fillStyle = light;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      };
      spot(from - 6, 96 * power);
      spot(reach, 118 * power * swell);
      for (let i = 0; i < 14; i++) {
        const part = (time * 1.8 + scatter(i)) % 1;
        const angle = Math.PI + (scatter(i + 30) - 0.5) * 2.5;
        const far = 40 + part * 170;
        c.fillStyle = `rgba(200, 250, 255, ${power * (1 - part)})`;
        c.beginPath();
        c.arc(
          reach + Math.cos(angle) * far,
          y + Math.sin(angle) * far + 70 * part * part,
          7 * (1 - part * 0.6),
          0,
          7,
        );
        c.fill();
      }
    },
  },
});
