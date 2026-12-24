import { defineWord } from '../../dictionary/word';
import { stances, blendStance, drawFighter, drawBurst, type Stance } from '../../pictures/fight';
import { rect, line } from '../../pictures/sketch';

const low: Stance = {
  ...stances.crouch,
  hip: 52,
  lean: 0.55,
  feet: [
    [40, 0],
    [-34, 0],
  ],
  hands: [
    [46, -46],
    [26, -56],
  ],
};

export default defineWord({
  name: 'Crouch',
  summary: 'Gets low to hide or fit',
  meaning:
    'Holding a button makes the character bend down. They become a smaller target, fit into low spaces and move slowly and quietly.',
  ask: 'Add a crouch: lower the body and the collision shape to about 60 percent height, halve the movement speed, blend in over about 0.15 seconds, and block standing up under a low ceiling.',
  right: ['Shots at head height pass over', 'The knees bend and the feet stay on the ground'],
  wrong: ['The whole body shrinking or sinking into the floor', 'Standing up through a ceiling'],
  searches:
    'duck down kneel sneak low profile hide behind cover stealth ctrl squat smaller hitbox dodge bullets overhead',
  confusedWith: ['ground-slide', 'taking-cover', 'squash-and-stretch'],
  order: 98,
  picture: {
    kind: 'motion',
    background: '#57708a',
    loop: 3,
    still: 1,
    frames: [0.3, 0.75, 0.95, 1.2, 2.4],
    draw(pen, time, on) {
      const { c, ease } = pen;
      const ground = 440;
      rect(c, -900, ground, 3000, 900, '#26333f');
      const down = on ? ease((time - 0.45) / 0.18) - ease((time - 1.9) / 0.25) : 0;
      const shotX = 800 - Math.max(0, time - 0.55) * 1050;
      const y = 252;
      const hit = !on && shotX < 372;
      rect(c, 640, 215, 200, 74, '#26333f', 10);
      if (time > 0.55 && shotX > (hit ? 372 : -300)) {
        line(
          c,
          [
            [640, y],
            [Math.max(shotX, hit ? 372 : -300), y],
          ],
          6,
          '#ffffff50',
          [3, 14],
        );
        rect(c, shotX - 34, y - 12, 68, 24, '#ff6a4a', 12);
      }
      const back = hit ? ease((time - 0.95) / 0.3) : 0;
      const pose = hit
        ? blendStance(stances.guard, stances.hurt, back)
        : blendStance(stances.guard, low, down);
      drawFighter(pen, 340 - back * 34, ground, pose, { sword: 0, hurt: hit });
      if (hit && time < 1.2) drawBurst(pen, 366, y, 64, '#ffd84a');
    },
  },
});
