import { defineWord } from '../../dictionary/word';
import { blendStance, drawFighter, fighterPoints, stances, type Stance } from '../../pictures/fight';

const background = '#43246b';
const ready: Stance = { ...stances.guard, hip: 120, sword: 0.2 };
const struck: Stance = {
  hip: 100,
  lean: -0.02,
  feet: [
    [52, 0],
    [-52, 0],
  ],
  hands: [
    [44, 58],
    [-44, -40],
  ],
  sword: 1.32,
  turn: 0,
};
const further: Stance = {
  ...struck,
  hip: 92,
  lean: -0.27,
  hands: [
    [66, 60],
    [-62, -14],
  ],
  sword: 0.92,
};

export default defineWord({
  name: 'Moving hold',
  summary: 'A held pose that keeps drifting',
  meaning:
    'When a character strikes a pose and holds it, the body keeps creeping a tiny bit further into it. A pose that locks completely looks like the game has frozen.',
  ask: 'Use a moving hold: after hitting the pose, keep drifting slowly a few percent further into it for the 20 to 30 frames it is held, instead of freezing head, chest and hands.',
  right: ['The pose never quite stops', 'It drifts further into the pose, not back out of it'],
  wrong: [
    'Everything locking at once, like a paused video',
    'Drifting so far that it becomes a new move',
    'Bobbing up and down in a loop (that is idle breathing)',
  ],
  searches:
    'frozen pose dead hold victory pose paused stiff statue drift slow creep hold still dramatic pose lifeless freeze ultimate cutscene',
  confusedWith: ['idle-breathing', 'hit-stop', 'easing'],
  order: 55,
  picture: {
    kind: 'motion',
    background,
    loop: 3.2,
    still: 2.3,
    frames: [0.15, 0.5, 1.1, 1.7, 2.35],
    draw(pen, time, on) {
      const { c, floor, ease, clamp, mix } = pen;
      const [x, ground, size] = [340, 494, 1.32];
      floor(ground);
      const arrived = 0.48;
      const lets = 2.45;
      const held = clamp((time - arrived) / (lets - arrived));
      const drift = on ? 1 - (1 - held) ** 1.5 : 0;
      const pose = blendStance(struck, further, drift);
      const shown =
        time < arrived
          ? blendStance(ready, struck, ease(((time - 0.2) / (arrived - 0.2)) ** 0.8 || 0))
          : blendStance(pose, ready, ease((time - lets) / 0.55));
      // Outlines of where the hold begins and where it ends
      const outline = (stance: Stance, line: string, fill: string) => {
        const draw = (color: string, dx = 0, dy = 0) =>
          drawFighter(pen, x + dx, ground + dy, stance, {
            size,
            sword: 118,
            colors: [color, color, color],
            swordColor: color,
          });
        for (let i = 0; i < 12; i++)
          draw(line, Math.cos((i / 6) * Math.PI) * 4, Math.sin((i / 6) * Math.PI) * 4);
        draw(fill);
        c.beginPath();
        c.arc(...fighterPoints(x, ground, stance, { size }).head, 34 * size, 0, 7);
        c.fillStyle = fill;
        c.fill();
      };
      // Sinks into the background once the hold is over
      const gone = ease((time - lets) / 0.6);
      const sink = (color: [number, number, number]) =>
        `rgb(${color.map((part, i) => mix(part, [67, 36, 107][i]!, gone)).join(' ')})`;
      if (time > arrived && gone < 1) outline(struck, sink([168, 139, 208]), sink([91, 59, 134]));
      drawFighter(pen, x, ground, shown, { size, sword: 118 });
      // How long the pose is held
      c.fillStyle = '#0005';
      c.fillRect(610, 90, 26, 330);
      c.fillStyle = '#fff';
      const tall = 330 * (time > lets ? 1 - ease((time - lets) / 0.55) : held);
      c.fillRect(610, 420 - tall, 26, tall);
    },
  },
});
