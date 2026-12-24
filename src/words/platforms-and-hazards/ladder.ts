import { defineWord } from '../../dictionary/word';
import { stances, drawFighter } from '../../pictures/fight';
import { rect, hop, runningStance } from '../../pictures/sketch';

export default defineWord({
  name: 'Ladder',
  summary: 'Climb straight up and down',
  meaning:
    'A thing you grab and climb at a steady speed, without gravity, to reach another floor. Hands and feet move rung by rung.',
  ask: 'Add a ladder: near it, pressing up attaches and centers the player, turns gravity off and climbs at a steady speed, with hands and feet landing on the rungs. Step off cleanly at the top.',
  right: ['Hands land on the rungs', 'Centered on the ladder while climbing'],
  wrong: ['Floating upward beside it', 'Falling off at the very top', 'Climbing with a running animation'],
  searches:
    'climb up rungs rope vine stairs vertical movement get to upper floor donkey kong latch on climbing animation',
  confusedWith: ['one-way-platform', 'zipline', 'ledge-grab', 'mantle'],
  order: 60,
  picture: {
    kind: 'motion',
    background: '#35608a',
    loop: 4,
    still: 1.5,
    frames: [0.2, 0.9, 1.6, 2.3, 3.4],
    draw(pen, time, on) {
      const { c, ease, mix, clamp } = pen;
      const [low, high] = [470, 190];
      rect(c, -900, low, 3000, 900, '#152c45');
      rect(c, 440, high, 1500, 40, '#152c45');
      rect(c, 440, high, 1500, 10, '#8fc7f0');
      if (on) {
        for (const x of [376, 440]) rect(c, x - 6, high - 60, 12, low - high + 60, '#e8a860', 4);
        for (let y = high - 40; y < low; y += 34) rect(c, 376, y, 64, 10, '#e8a860', 4);
      }
      const size = 0.6;
      const walk = clamp(time / 0.6);
      const climb = clamp((time - 0.7) / 1.7);
      const off = ease((time - 2.45) / 0.8);
      if (on && time > 0.6 && time < 2.5) {
        const y = mix(low, high, climb);
        const beat = Math.sin(climb * 26);
        drawFighter(
          pen,
          402,
          y,
          {
            ...stances.guard,
            lean: 0.08,
            hip: 106,
            feet: [
              [24, 16 + beat * 16],
              [20, 16 - beat * 16],
            ],
            hands: [
              [40, 40 - beat * 22],
              [36, 40 + beat * 22],
            ],
          },
          { size, sword: 0 },
        );
      } else if (on && time >= 2.5)
        drawFighter(pen, mix(420, 580, off), high, runningStance(off * 1.2), { size, sword: 0 });
      else if (time <= 0.6)
        drawFighter(pen, mix(200, 402, walk), low, runningStance(walk * 1.6), { size, sword: 0 });
      else {
        const [x, y] = hop([402, low], [402, low], 90, ((time - 0.6) % 0.85) / 0.6);
        drawFighter(
          pen,
          x,
          y,
          {
            ...stances.jump,
            hands: [
              [30, 84],
              [20, 80],
            ],
          },
          { size, sword: 0 },
        );
      }
    },
  },
});
