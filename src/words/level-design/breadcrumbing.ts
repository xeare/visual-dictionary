import { defineWord } from '../../dictionary/word';
import { along, plan, coin, chest, type Point } from '../../pictures/sketch';
import { drawFromAbove } from '../../pictures/top-down';

const route: Point[] = [
  [90, 440],
  [90, 250],
  [300, 250],
  [300, 90],
  [520, 90],
  [520, 330],
  [660, 330],
];

export default defineWord({
  name: 'Breadcrumbing',
  summary: 'Small things lead the way',
  meaning:
    'Small rewards or lights are laid out one after another so that picking up one shows you the next. Without a word, the player follows them to where you want them to go.',
  ask: 'Use breadcrumbing: place small pickups or lights along the intended route, each one visible from the last, closest together at turns, ending at the goal.',
  right: ['From each piece you can see the next one', 'The trail bends exactly where the player should turn'],
  wrong: [
    'Coins scattered evenly everywhere, pointing nowhere',
    'Gaps so long that the trail is lost',
    'A glowing line painted on the floor',
  ],
  searches:
    'coins lead the way trail guide player follow path hansel gretel lights corridor subtle guidance which way pickups',
  confusedWith: ['landmark', 'signposting', 'pickup-magnet'],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#3a2c4e',
    loop: 4.6,
    still: 1.5,
    frames: [0.2, 1.1, 2, 3, 4.1],
    draw(pen, time, on) {
      const { c } = pen;
      plan(
        c,
        [
          [40, 40, 100, 460],
          [40, 200, 680, 100],
          [250, 40, 100, 460],
          [250, 40, 320, 100],
          [470, 40, 100, 460],
          [470, 280, 250, 100],
        ],
        '#8d7a9e',
        '#251a35',
      );
      chest(c, 668, 362, 62);
      const part = on ? time / 4.2 : 0;
      const [x, y, facing] = on
        ? along(route, part)
        : along(
            [
              [90, 440],
              [90, 250],
              [160, 250],
              [90, 250],
              [90, 90],
              [90, 250],
              [160, 250],
            ],
            time / 4.6,
          );
      if (on)
        for (let i = 1; i < 21; i++) {
          const p = i / 21;
          if (p < part + 0.01) continue;
          const [px, py] = along(route, p);
          coin(c, px, py, 13, Math.cos(time * 3 + i * 0.5));
        }
      drawFromAbove(pen, x, y, facing, { size: 27 });
    },
  },
});
