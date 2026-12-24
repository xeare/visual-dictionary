import { defineWord } from '../../dictionary/word';
import { rect, disc, line, along, plan, type Point } from '../../pictures/sketch';
import { drawFromAbove } from '../../pictures/top-down';

const around: Point[] = [
  [150, 420],
  [150, 90],
  [620, 90],
  [620, 420],
  [400, 420],
];

export default defineWord({
  name: 'Shortcut loop',
  summary: 'Long way around opens a shortcut',
  meaning:
    'After a long route you find yourself behind a door you passed at the start. Opening it from this side joins the end to the beginning, so you never have to walk the long way again.',
  ask: 'Add a shortcut loop: let the far end of the route come back beside its start, behind a door that opens only from the far side and stays open for good.',
  right: ['The end of the path is next to its beginning', 'Once opened, it stays open'],
  wrong: [
    'Walking all the way back through empty rooms',
    'A door that could have been opened from the start',
  ],
  searches:
    'dark souls elevator unlock door from other side does not open from this side backtracking interconnected loop back bonfire metroidvania',
  confusedWith: ['hub-and-spoke', 'one-way-drop', 'gated-area'],
  order: 90,
  picture: {
    kind: 'motion',
    background: '#20262f',
    loop: 6,
    still: 4,
    frames: [0.4, 1.8, 3.2, 4.1, 5],
    draw(pen, time, on) {
      const { c, ease } = pen;
      plan(
        c,
        [
          [90, 40, 120, 440],
          [90, 40, 590, 110],
          [560, 40, 120, 440],
          [310, 360, 370, 120],
        ],
        '#8b93a1',
        '#0f1319',
      );
      rect(c, 196, 360, 128, 120, '#8b93a1');
      const opened = on ? ease((time - 3.7) / 0.4) : 0;
      rect(c, 236, 346 - opened * 86, 40, 148, '#b0662c', 6);
      rect(c, 248, 400 - opened * 86, 16, 34, '#ffd23c', 4);
      disc(c, 150, 430, 40, '#ff9a3c50');
      disc(c, 150, 430, 16, '#ffb84a');
      const out = time / 3.4;
      const [x, y, facing] =
        out < 1
          ? along(around, out)
          : on
            ? along(
                [
                  [400, 420],
                  [320, 420],
                  [150, 380],
                ],
                (time - 3.4) / 1.6,
              )
            : along([...around].reverse(), (time - 3.7) / 3.4);
      line(c, around, 7, '#ffffff66', [2, 17]);
      if (on && opened > 0.5)
        line(
          c,
          [
            [390, 420],
            [195, 420],
          ],
          11,
          '#7dff9a',
          [2, 20],
        );
      drawFromAbove(pen, x, y, facing, { size: 28 });
    },
  },
});
