import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Coyote time',
  summary: 'You can still jump just late',
  meaning:
    'For a split second after running off a ledge, the jump button still works. Players never notice it; they only feel that the game is fair.',
  ask: 'Add coyote time: keep jumping allowed for about 0.1 seconds after the player walks off a ledge, but only if they did not already jump.',
  right: ['A slightly late press still jumps', 'Nobody notices it is there'],
  wrong: ['Falling although you pressed jump at the edge', 'Jumping in midair long after leaving the ledge'],
  searches:
    "platformer ledge edge jump late missed jump unfair fall off didn't jump grace period celeste cartoon forgiving",
  confusedWith: [
    'input-buffering',
    'invincibility-frames',
    'apex-hang-time',
    'variable-jump-height',
    'generous-hitbox',
    'ledge-forgiveness',
  ],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#6b4a9c',
    loop: 2.8,
    still: 1.12,
    frames: [0.5, 0.86, 0.94, 1.2, 1.55],
    draw({ c, block, button, clamp }, time, on) {
      const [ledge, landing, ground] = [330, 560, 330];
      c.fillStyle = '#2c1b47';
      c.fillRect(-900, ground, 900 + ledge, 900);
      c.fillRect(landing, ground, 1200, 900);
      // The grace period past the edge
      if (on) {
        c.fillStyle = '#7dff9a55';
        c.fillRect(ledge, ground - 110, 62, 110);
      }
      const speed = 330;
      const start = 40;
      const leaves = (ledge + 24 - start) / speed;
      const pressed = leaves + 0.07;
      const at = (t: number): [number, number] => {
        const x = start + speed * t;
        if (t < leaves) return [x, ground];
        const slip = 900 * (Math.min(t, pressed) - leaves) ** 2;
        if (!on || t < pressed) return [x, ground + 900 * (t - leaves) ** 2];
        const air = t - pressed;
        const y = ground + slip - 640 * air + 900 * air * air;
        return [x, air > 0.3 && y > ground ? ground : y];
      };
      c.strokeStyle = '#ffffff88';
      c.lineWidth = 6;
      c.setLineDash([4, 16]);
      c.lineCap = 'round';
      c.beginPath();
      for (let t = 0; t < 1.8; t += 0.02) {
        const [x, y] = at(t);
        if (y < 620) c.lineTo(x, y - 40);
      }
      c.stroke();
      c.setLineDash([]);
      const [px, py] = at(pressed);
      c.fillStyle = '#ff5a4a';
      c.beginPath();
      c.arc(px, py - 40, 13, 0, 7);
      c.fill();
      const [x, y] = at(time);
      block(x, y, { size: 78 });
      button(120, 470, time > pressed && time < pressed + 0.35 ? 1 : clamp(0));
    },
  },
});
