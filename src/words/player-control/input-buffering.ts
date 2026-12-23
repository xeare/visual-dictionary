import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Input buffering',
  summary: 'An early press still counts',
  meaning:
    'If you press a button slightly too early, the game remembers it and acts as soon as it can, such as jumping the moment you land.',
  ask: 'Add input buffering: remember a button press for about 0.15 seconds and carry it out as soon as the action becomes possible, then clear it.',
  right: ['Pressing just before landing still jumps', 'Combos feel easy to chain'],
  wrong: ['Presses that are ignored for being a moment early', 'Old presses firing long after you let go'],
  searches:
    "button ignored unresponsive jump didn't register early press queue remember input combo landing eaten inputs",
  confusedWith: ['coyote-time', 'animation-canceling', 'corner-correction', 'combo-chain'],
  order: 60,
  picture: {
    kind: 'motion',
    background: '#1d6f73',
    loop: 2.6,
    still: 1.02,
    frames: [0.4, 0.72, 0.82, 1.05, 1.5],
    draw({ c, block, button, floor }, time, on) {
      const ground = 380;
      floor(ground);
      const speed = 270;
      const lands = 0.82;
      const pressed = 0.7;
      const at = (t: number): [number, number] => {
        const x = 90 + speed * t;
        if (t < lands) return [x, ground - 240 * (1 - ((t - 0.27) / 0.55) ** 2)];
        const air = t - lands;
        if (!on || air > 0.92) return [x, ground];
        return [x, ground - 240 * (1 - ((air - 0.46) / 0.46) ** 2)];
      };
      const [px, py] = at(pressed);
      const [lx] = at(lands);
      // How long the press is remembered
      if (on) {
        c.fillStyle = '#7dff9a55';
        c.fillRect(px, ground - 118, lx - px + 8, 118);
      }
      c.strokeStyle = '#ffffff88';
      c.lineWidth = 6;
      c.setLineDash([4, 16]);
      c.lineCap = 'round';
      c.beginPath();
      for (let t = 0; t < 2.4; t += 0.02) {
        const [x, y] = at(t);
        c.lineTo(x, y - 40);
      }
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = '#ff5a4a';
      c.beginPath();
      c.arc(px, py - 40, 13, 0, 7);
      c.fill();
      const [x, y] = at(time);
      const squash = Math.exp(-(((time - lands) / 0.05) ** 2)) * 0.25;
      block(x, y, { size: 78, stretch: 1 - squash });
      button(120, 480, time > pressed && time < pressed + 0.3 ? 1 : 0);
    },
  },
});
