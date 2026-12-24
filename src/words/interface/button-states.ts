import { defineWord } from '../../dictionary/word';

const [loop, over, press, release, leave] = [3.6, 0.9, 1.7, 2.05, 2.7];

export default defineWord({
  name: 'Button states',
  summary: 'Buttons react to pointing and pressing',
  meaning:
    'A button looks a little different when idle, when you point at it, while it is pressed and when it cannot be used. You always know what will respond before you click.',
  ask: 'Give every button four clear states: idle, hover (brighter and slightly larger), pressed (pushed down within 50 ms), and disabled (gray, no reaction). Add a visible focus ring for keyboard and controller.',
  right: ['It lights up when you point at it', 'It sinks while you hold it down'],
  wrong: [
    'Nothing changes until the click has worked',
    'Unusable buttons look the same as the others',
    'Slow fades that make it feel late',
  ],
  searches:
    'hover pressed disabled focus click feedback menu feels dead ui button highlight unresponsive interface rollover active',
  confusedWith: [
    'radial-menu',
    'outline-highlight',
    'cooldown-sweep',
    'skeleton-loading',
    'tooltip',
    'pressure-plate',
  ],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#d9cfe8',
    loop,
    still: 1.4,
    frames: [0.3, 1.4, 1.85, 2.4, 3.2],
    draw(pen, time, on) {
      const { c, ease, mix } = pen;
      const button = (y: number, label: string, hover: number, down: number, enabled: boolean) => {
        const depth = 22;
        c.save();
        c.translate(380, y + depth * down);
        c.scale(1 + 0.07 * hover * (1 - down), 1 + 0.07 * hover * (1 - down));
        const [w, h] = [430, 118];
        c.fillStyle = enabled ? '#1c5a34' : '#8d8a94';
        c.beginPath();
        c.roundRect(-w / 2, -h / 2 + depth * (1 - down), w, h, 28);
        c.fill();
        c.fillStyle = !enabled ? '#b3b0ba' : down > 0.5 ? '#23934f' : hover > 0.5 ? '#5fe08d' : '#34b566';
        c.beginPath();
        c.roundRect(-w / 2, -h / 2, w, h, 28);
        c.fill();
        c.fillStyle = !enabled ? '#8d8a94' : hover > 0.5 && down < 0.5 ? '#0d3a1e' : '#ffffff';
        c.font = '800 58px "Figtree Variable", system-ui, sans-serif';
        c.textAlign = 'center';
        c.fillText(label, 0, 20);
        c.restore();
      };
      const hover = on ? ease((time - over) / 0.1) - ease((time - leave) / 0.1) : 0;
      const down = on ? ease((time - press) / 0.05) - ease((time - release) / 0.1) : 0;
      button(156, 'Play', hover, down, true);
      button(366, 'Continue', 0, 0, !on);
      // The pointer
      const there = ease((time - 0.4) / 0.5) * (1 - ease((time - leave + 0.05) / 0.5));
      const [x, y] = [mix(690, 480, there), mix(486, 172, there) + (time > press && time < release ? 14 : 0)];
      c.fillStyle = '#17130f';
      c.strokeStyle = '#fff';
      c.lineWidth = 9;
      c.lineJoin = 'round';
      c.beginPath();
      for (const [dx, dy] of [
        [0, 0],
        [0, 82],
        [20, 65],
        [36, 98],
        [52, 90],
        [37, 58],
        [62, 56],
      ] as const)
        c.lineTo(x + dx, y + dy);
      c.closePath();
      c.stroke();
      c.fill();
    },
  },
});
