import { defineWord } from '../../dictionary/word';
import { stances, blendStance, drawFighter, drawBurst, scatter, type Stance } from '../../pictures/fight';
import { rect, disc, line, runningStance } from '../../pictures/sketch';

const sliding: Stance = {
  ...stances.guard,
  hip: 32,
  lean: -0.75,
  feet: [
    [96, 6],
    [62, 34],
  ],
  hands: [
    [-34, -46],
    [52, -20],
  ],
};

export default defineWord({
  name: 'Ground slide',
  summary: 'Drops low and slides under',
  meaning:
    'While running, the character drops onto one hip and slides forward, low enough to fit under things, keeping their speed for a moment before standing up again.',
  ask: 'Add a ground slide: pressing crouch while running drops to half height, gives a short speed boost that fades over about 0.7 seconds, shrinks the collision shape, and only stands up where there is room.',
  right: ['Low pose, feet first, with dust behind', 'Speed carries over into the run afterward'],
  wrong: ['Stopping dead and then crouching', 'Standing up inside a low ceiling'],
  searches:
    'slide under run and slide apex titanfall baseball slide low gap momentum slide kick duck under parkour',
  confusedWith: ['dodge-roll', 'crouch', 'skid-turn', 'mantle'],
  order: 97,
  picture: {
    kind: 'motion',
    background: '#d98f5c',
    loop: 2.6,
    still: 1.1,
    frames: [0.3, 0.72, 0.95, 1.3, 2.1],
    draw(pen, time, on) {
      const { c, ease } = pen;
      const ground = 440;
      rect(c, -900, ground, 3000, 900, '#6e3a22');
      rect(c, 330, -300, 190, 610, '#8a4a2c');
      rect(c, 330, 290, 190, 20, '#ffd24a');
      const size = 0.84;
      const [down, up] = [0.62, 1.42];
      const x = on ? 40 + time * 330 : Math.min(40 + time * 330, 288);
      const low = on ? ease((time - down) / 0.14) - ease((time - up) / 0.2) : 0;
      const bumped = !on && x >= 288;
      const pose = blendStance(
        bumped ? { ...stances.hurt, lean: -0.2 } : runningStance(time * 1.9),
        sliding,
        low,
      );
      if (on && low > 0.3)
        for (let i = 0; i < 9; i++)
          disc(
            c,
            x - 40 - i * 21,
            ground - 8 - scatter(i) * 26,
            16 - i * 1.4,
            `rgba(255, 225, 190, ${0.75 - i * 0.08})`,
          );
      if (on && time > down)
        line(
          c,
          [
            [40 + down * 330, ground + 14],
            [Math.min(x, 40 + up * 330), ground + 14],
          ],
          7,
          '#ffe1be',
          [2, 14],
        );
      drawFighter(pen, x, ground, pose, { size, sword: 0, hurt: bumped });
      if (bumped && time < 1.1) drawBurst(pen, 326, 270, 54);
    },
  },
});
