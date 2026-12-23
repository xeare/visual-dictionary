import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';

export default defineWord({
  name: 'Splash',
  summary: 'Water leaps up in a crown',
  meaning:
    'When something hits water, a ring of water jumps up around it like a crown, breaks into drops at the top and falls back. Without it, things seem to pass through a flat picture.',
  ask: 'Add a splash where it hits the water: a crown-shaped sheet that shoots up fast, breaks into droplets at its rim and falls back, bigger for heavier or faster things.',
  right: ['Rises fast, falls back slower', 'Drops break off the top edge', 'Bigger things splash bigger'],
  wrong: [
    'Only flat rings on the surface (those are ripples)',
    'The object sinking with no reaction',
    'Drops that hang in the air',
  ],
  searches:
    'water drop crown splashing jump into lake pool stone rain puddle droplets spray plop hits water falls in dive milk',
  confusedWith: ['ripples', 'foam', 'particles', 'shockwave'],
  order: 26,
  picture: {
    kind: 'motion',
    background: '#5b8fd6',
    loop: 2.4,
    still: 0.76,
    frames: [0.4, 0.56, 0.72, 0.95, 1.3],
    draw({ c, block }, time, on) {
      const [cx, cy, squash] = [380, 400, 0.3];
      const hit = 0.5;
      const since = time - hit;
      c.fillStyle = '#17508f';
      c.fillRect(-900, 300, 2600, 900);
      c.fillStyle = '#1d5ea3';
      c.fillRect(-900, 300, 2600, 26);
      for (const delay of [0.05, 0.3]) {
        const age = since - delay;
        if (age <= 0 || age > 1.3) continue;
        c.strokeStyle = `rgba(160, 215, 255, ${0.75 * (1 - age / 1.3)})`;
        c.lineWidth = 7;
        c.beginPath();
        c.ellipse(cx, cy, 70 + 210 * age, (70 + 210 * age) * squash, 0, 0, 7);
        c.stroke();
      }
      const life = 0.95;
      const spikes = 13;
      const rising = since > 0 && since < life;
      const part = since / life;
      const wall = (from: number, to: number, color: string) => {
        const high = 235 * Math.max(0, 4 * part ** 0.75 * (1 - part ** 0.75));
        const radius = 74 + 74 * Math.sqrt(part);
        const steps = 90;
        c.fillStyle = color;
        c.beginPath();
        for (let i = 0; i <= steps; i++) {
          const a = from + ((to - from) * i) / steps;
          const spike = Math.abs(Math.cos((a * spikes) / 2)) ** 5;
          const up = high * (0.5 + 0.5 * spike);
          const r = radius * (1 + 0.42 * (up / 235));
          c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * squash - up);
        }
        for (let i = steps; i >= 0; i--) {
          const a = from + ((to - from) * i) / steps;
          c.lineTo(cx + Math.cos(a) * radius * 0.94, cy + Math.sin(a) * radius * 0.94 * squash);
        }
        c.fill();
      };
      const drops = (back: boolean) => {
        for (let i = 0; i < spikes * 2; i++) {
          const a = (i * Math.PI * 2) / spikes + (i >= spikes ? 0.24 : 0);
          if (Math.sin(a) < 0 !== back) continue;
          const age = since - 0.1 - 0.06 * scatter(i);
          if (age <= 0) continue;
          const r = 105 + age * (150 + 190 * scatter(i + 20));
          const up = 90 + age * (430 + 330 * scatter(i + 40)) - 1150 * age * age;
          if (up < 0) continue;
          c.fillStyle = '#eaf7ff';
          c.beginPath();
          c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * squash - up, 6 + 8 * scatter(i + 60), 0, 7);
          c.fill();
        }
      };
      if (on && rising) wall(Math.PI, Math.PI * 2, '#8cc8f7');
      if (on && since > 0) drops(true);
      if (since < 0.32) {
        c.save();
        c.beginPath();
        c.rect(-900, -900, 2600, 900 + cy);
        c.ellipse(cx, cy, 90, 90 * squash, 0, 0, 7);
        c.clip();
        block(cx, cy + 16 + (since < 0 ? -1500 * since * since - 700 * -since : 700 * since), { size: 120 });
        c.restore();
      }
      if (on && rising) wall(0, Math.PI, '#c5e6ff');
      if (on && since > 0) drops(false);
    },
  },
});
