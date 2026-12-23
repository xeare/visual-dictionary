import { defineWord } from '../../dictionary/word';
import { drawFigure, walkingFeet } from '../../pictures/figure';

export default defineWord({
  name: 'Foot placement',
  summary: 'Feet land on the actual ground',
  meaning:
    'Legs are adjusted on the fly so each foot rests on the real surface, such as a stair or a rock, instead of floating above it or sinking in. The method is called foot IK.',
  ask: 'Add foot IK: find the ground under each foot, bend the leg so the foot rests on it, tilt it to the slope, and lower the hips to match.',
  right: ['Each foot rests on its own step', 'Hips drop when one foot is lower'],
  wrong: ['Feet floating above or sinking into stairs', 'Knees snapping as the ground changes'],
  searches:
    'ik inverse kinematics feet floating stairs clipping through ground uneven terrain slope legs sink standing on rocks',
  confusedWith: ['foot-sliding', 'contact-shadows', 'procedural-animation', 'weight-shift'],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#2f6f5e',
    loop: 4,
    still: 1.72,
    frames: [0.5, 1.1, 1.72, 2.4, 3.1],
    draw(pen, time, on) {
      const { c } = pen;
      const blocks = [40, 100, 62, 138, 88, 30, 112, 150, 70, 120, 48, 96];
      const width = 104;
      const heightAt = (x: number) => 470 - blocks[((Math.floor(x / width) % 12) + 12) % 12]!;
      const x = 80 + time * 150;
      c.save();
      c.translate(380 - x * 0.55 - 170, 0);
      for (let i = -5; i < 14; i++) {
        const top = heightAt(i * width + 5);
        c.fillStyle = '#17382f';
        c.fillRect(i * width, top, width + 1, 900);
        c.fillStyle = '#9fd6b6';
        c.fillRect(i * width, top, width + 1, 9);
      }
      const feet = walkingFeet(x, 104).map(({ x: footX, lift }) => {
        // Aim for the middle of a block, like a careful step
        const center = (Math.floor(footX / width) + 0.5) * width - 8;
        const at = on ? footX + (center - footX) * 0.6 : footX;
        const flat = 470 - 92;
        const ground = on ? Math.min(heightAt(at - 8), heightAt(at + 22)) : flat;
        return [at, ground - 10 - lift * 46] as [number, number];
      }) as [[number, number], [number, number]];
      const lowest = Math.max(feet[0][1], feet[1][1]);
      const hip: [number, number] = [
        x + 10,
        on ? Math.min(lowest - 98, Math.min(feet[0][1], feet[1][1]) - 62) : 470 - 92 - 10 - 108,
      ];
      const swing = Math.sin((x / 208) * Math.PI * 2);
      drawFigure(pen, {
        hip,
        feet,
        lean: 0.08,
        hands: [
          [hip[0] - swing * 42 + 12, hip[1] - 6],
          [hip[0] + swing * 42 + 12, hip[1] - 6],
        ],
      });
      c.restore();
    },
  },
});
