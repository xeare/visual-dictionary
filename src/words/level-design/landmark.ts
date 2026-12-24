import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, disc, line, shape, tree } from '../../pictures/sketch';

export default defineWord({
  name: 'Landmark',
  summary: 'Tall thing visible from everywhere',
  meaning:
    'One big, unmistakable thing, such as a tower or a mountain, that you can see from almost anywhere. It tells you where you are and pulls you toward it. Theme parks call it a weenie.',
  ask: 'Add a landmark: one tall structure with a unique outline and color, visible above everything else from most of the map, so players can find their way without a marker.',
  right: ['You spot it from far away and know the direction', 'Nothing else shares its outline'],
  wrong: [
    'Many towers that look alike',
    'Hidden behind trees and hills most of the time',
    'A floating icon instead (that is an objective marker)',
  ],
  searches:
    'weenie tower on the horizon where to go getting lost navigation orientation wayfinding castle disney big thing in distance mountain',
  confusedWith: ['breadcrumbing', 'scale-reference', 'objective-marker', 'vantage-point'],
  order: 20,
  picture: {
    kind: 'motion',
    background: '#f6b98a',
    loop: 5,
    still: 2,
    frames: [0.3, 1.2, 2.1, 3, 3.9],
    draw({ c, block }, time, on) {
      const view = time * 190;
      disc(c, 180, 190, 60, '#ffe6b8');
      for (let i = -1; i < 10; i++) disc(c, i * 230 - view * 0.12, 440, 170, '#dd9a86');
      if (on) {
        const x = 560 - view * 0.16;
        shape(
          c,
          [
            [x - 46, 460],
            [x - 30, 80],
            [x + 30, 80],
            [x + 46, 460],
          ],
          '#7a4b8f',
        );
        shape(
          c,
          [
            [x - 62, 90],
            [x, -40],
            [x + 62, 90],
          ],
          '#e0457a',
        );
        rect(c, x - 50, 80, 100, 26, '#9b67b0', 6);
        for (const y of [140, 210, 280]) rect(c, x - 9, y, 18, 34, '#ffe38a', 9);
        line(
          c,
          [
            [x, -40],
            [x, -66],
          ],
          6,
          '#7a4b8f',
        );
      }
      for (let i = -1; i < 16; i++) tree(c, i * 150 - view * 0.45, 470, 230 + scatter(i) * 40, '#8a5f86');
      rect(c, -900, 430, 3000, 900, '#5b4a78');
      for (let i = -1; i < 14; i++) tree(c, i * 270 - view, 480, 150 + scatter(i + 40) * 50, '#4c3d6b');
      block(250, 462 - Math.abs(Math.sin(time * 9)) * 12, { size: 74 });
    },
  },
});
