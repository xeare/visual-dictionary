import { defineWord } from '../../dictionary/word';
import { rect, line, shape } from '../../pictures/sketch';

export default defineWord({
  name: 'Slippery ice',
  summary: 'You keep sliding after stopping',
  meaning:
    'A floor with almost no grip. You get going slowly, and when you let go you keep sliding, so you have to plan where you will stop.',
  ask: 'Make the ice slippery: cut acceleration and braking to about 15 percent of normal on it, keep top speed the same, let turning lag, and show the slide with scratches and a leaning pose.',
  right: ['A long glide after you let go of the button', 'Slow to start and slow to turn'],
  wrong: [
    'The same grip as on ground',
    'So little control that it feels broken',
    'Feet running in place while stopped',
  ],
  searches:
    'ice physics frozen floor sliding no friction low traction skate slide too far cannot stop ice level',
  confusedWith: ['skid-turn', 'ice-and-frost', 'foot-sliding', 'momentum'],
  order: 140,
  picture: {
    kind: 'motion',
    background: '#a8d8ea',
    loop: 4,
    still: 1.6,
    frames: [0.3, 0.9, 1.4, 2, 3.2],
    draw({ c, block, button, clamp }, time, on) {
      const lets = 1;
      rect(c, -900, 420, 3000, 900, on ? '#e9faff' : '#7b5b40');
      rect(c, -900, 420, 3000, 14, on ? '#ffffff' : '#6fae4c');
      if (on)
        for (let i = -2; i < 12; i++)
          line(
            c,
            [
              [i * 90, 470],
              [i * 90 + 40, 446],
            ],
            5,
            '#b5e0ee',
          );
      rect(c, 620, 300, 900, 900, '#5b7f94');
      const speed = 300;
      const from = 70;
      const slid = (t: number) =>
        t < lets
          ? from + speed * t * (on ? clamp(t * 1.2) ** 0.5 : 1)
          : from +
            speed * lets +
            (on ? 190 * (1 - Math.exp(-(t - lets) * 1.7)) : 14 * clamp((t - lets) * 12));
      const x = slid(time);
      rect(c, from + speed * lets - 4, 330, 8, 90, '#e8503a', 4);
      shape(
        c,
        [
          [from + speed * lets, 330],
          [from + speed * lets + 52, 348],
          [from + speed * lets, 366],
        ],
        '#e8503a',
      );
      if (on && time > lets) {
        line(
          c,
          [
            [from + speed * lets, 432],
            [x - 34, 432],
          ],
          6,
          '#7fbfd6',
        );
        for (let i = 1; i < 5; i++)
          block(slid(Math.max(lets, time - i * 0.14)), 420, { size: 74, alpha: 0.13 });
      }
      block(x, 420, { size: 74, lean: time < lets ? -0.12 : on ? 0.24 * Math.exp(-(time - lets) * 1.1) : 0 });
      button(110, 90, time < lets ? 1 : 0);
    },
  },
});
