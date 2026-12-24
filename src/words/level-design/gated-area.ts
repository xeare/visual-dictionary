import { defineWord } from '../../dictionary/word';
import { ink, rect, disc, along, plan, chest, item, type Point } from '../../pictures/sketch';
import { drawFromAbove } from '../../pictures/top-down';

export default defineWord({
  name: 'Gated area',
  summary: 'Closed until you find the key',
  meaning:
    'A part of the map you can see but not enter until you have a key, a tool or a new ability. It gives you a reason to explore, and a reason to come back.',
  ask: 'Gate this area: show the locked door early, make what opens it obvious from its color or shape, and place the key somewhere that takes a short detour. Never lock the player in.',
  right: ['You see the lock before you see the key', 'The key and the door clearly belong together'],
  wrong: [
    'A door that is locked for no visible reason',
    'The key right beside the door',
    'A key you can lose for good',
  ],
  searches:
    'lock and key locked door need item ability gate metroidvania zelda red key progression blocked come back later',
  confusedWith: ['shortcut-loop', 'secret-area', 'chokepoint', 'one-way-drop', 'pressure-plate'],
  order: 110,
  picture: {
    kind: 'motion',
    background: '#33284d',
    loop: 5,
    still: 0.9,
    frames: [0.4, 1.1, 2.4, 3.5, 4.6],
    draw(pen, time, on) {
      const { c, ease } = pen;
      plan(
        c,
        [
          [30, 200, 400, 120],
          [190, 200, 110, 290],
          [470, 130, 260, 260],
        ],
        '#a79bc4',
        '#1b1330',
      );
      rect(c, 416, 200, 68, 120, '#a79bc4');
      chest(c, 640, 290, 84);
      const opened = on ? ease((time - 3.5) / 0.4) : 1;
      const route: Point[] = on
        ? [
            [60, 260],
            [370, 260],
            [245, 260],
            [245, 440],
            [245, 260],
            [375, 260],
          ]
        : [
            [60, 260],
            [560, 260],
          ];
      const part = on ? time / 3.4 : time / 2.3;
      const walking = !on || time < 3.6;
      const [x, y, facing] = walking
        ? along(route, part)
        : along(
            [
              [375, 260],
              [560, 260],
            ],
            (time - 3.7) / 0.9,
          );
      const has = on && time > 2.0;
      if (on) {
        rect(c, 432, 190 - opened * 120, 36, 140, '#e8443c', 6);
        if (opened < 0.4) {
          disc(c, 450, 252, 12, ink);
          rect(c, 444, 254, 12, 26, ink);
        }
        if (!has) {
          disc(c, 245, 450, 38, '#ffffff30');
          item(c, 'key', 245, 450, 62);
        }
      }
      drawFromAbove(pen, x, y, facing, { size: 30 });
      if (has && time < 3.7) item(c, 'key', x, y - 56, 50);
    },
  },
});
