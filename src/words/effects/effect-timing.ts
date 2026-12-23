import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';

export default defineWord({
  name: 'Effect timing',
  summary: 'Quick build, big peak, soft fade',
  meaning:
    'Good effects have three parts: a short build, one sudden brightest moment, and a softer fade. An effect that just switches on and off feels flat. The curve below shows brightness over time.',
  ask: 'Shape the effect timing: a short build, a sudden peak within the first quarter of its life, then a soft fade. Do not switch it on and off at one constant brightness.',
  right: ['One clear brightest moment, early on', 'The fade is longer than the build'],
  wrong: [
    'Same size and brightness from start to end',
    'A fade that hangs around and hides the action',
    'A freeze at the peak (that is hit stop)',
  ],
  searches:
    'explosion spell feels flat weak boring no punch pop then fade curve build up climax dissipate lifetime over time brightness effect stages',
  confusedWith: ['easing', 'anticipation', 'charge-up', 'hit-stop'],
  order: 35,
  picture: {
    kind: 'motion',
    background: '#6a2470',
    loop: 2.6,
    still: 0.74,
    frames: [0.2, 0.52, 0.74, 1.15, 1.65],
    draw(pen, time, on) {
      const { c, clamp, ease } = pen;
      const [starts, lasts] = [0.4, 1.5];
      const strength = (part: number) => {
        if (part <= 0 || part >= 1) return 0;
        if (!on) return 0.45;
        if (part < 0.16) return 0.16 * ease(part / 0.16);
        if (part < 0.21) return 0.16 + 0.84 * ((part - 0.16) / 0.05);
        return (1 - (part - 0.21) / 0.79) ** 2;
      };
      const part = (time - starts) / lasts;
      const now = strength(part);
      const [x, y] = [380, 178];
      if (now > 0) {
        const after = on ? clamp((part - 0.21) / 0.79) : 0;
        const reach = on ? 30 + 145 * Math.min(1, now * 1.05 + after * 0.75) : 95;
        const alpha = on ? clamp(now * 1.25 + (part < 0.21 ? 0.6 : 0)) : 1;
        c.save();
        c.globalAlpha = alpha;
        const light = c.createRadialGradient(x, y, 0, x, y, reach * 1.7);
        light.addColorStop(0, `rgba(255, 190, 90, ${0.35 + 0.6 * now})`);
        light.addColorStop(1, 'rgba(255, 120, 60, 0)');
        c.fillStyle = light;
        c.fillRect(-900, -300, 2600, 1100);
        drawBurst(pen, x, y, reach, '#ff9a3d', 11);
        drawBurst(pen, x, y, reach * 0.72, '#ffd35e', 11);
        if (now > 0.4)
          drawBurst(pen, x, y, reach * 0.48 * (on ? 0.6 + 0.4 * now : 1), on ? '#ffffff' : '#ffe9a8', 11);
        c.restore();
      }
      // Brightness over time
      const [left, bottom, wide, tall] = [120, 490, 520, 118];
      c.fillStyle = '#0004';
      c.beginPath();
      c.roundRect(left - 24, bottom - tall - 22, wide + 48, tall + 40, 14);
      c.fill();
      const curve = (until: number, color: string) => {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(left, bottom);
        for (let i = 0; i <= 200; i++) {
          const p = i / 200;
          if (p > until) break;
          c.lineTo(left + p * wide, bottom - tall * strength(clamp(p * 1.12 - 0.06)));
        }
        c.lineTo(left + until * wide, bottom);
        c.fill();
      };
      const reached = clamp((part + 0.06) / 1.12);
      curve(1, '#ffffff40');
      // Fades out before it starts over
      c.save();
      c.globalAlpha = clamp((2.6 - time) / 0.3);
      curve(reached, '#ffc93c');
      c.globalAlpha *= clamp(time / 0.12);
      c.fillStyle = '#fff';
      c.fillRect(left + reached * wide - 3, bottom - tall - 12, 6, tall + 20);
      c.restore();
    },
  },
});
