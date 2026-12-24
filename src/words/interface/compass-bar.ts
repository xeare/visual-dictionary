import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, shape, write, tree } from '../../pictures/sketch';

export default defineWord({
  name: 'Compass bar',
  summary: 'Strip on top shows directions',
  meaning:
    'A thin strip along the top of the screen slides as you turn, with north, east, south and west and small symbols for goals, so you know which way you face without opening a map.',
  ask: 'Add a compass bar: a thin strip at the top center covering about 120 degrees, with N, E, S, W and tick marks, that slides as the camera turns and shows goal icons.',
  right: ['The strip slides exactly as you turn', 'A goal in the middle is straight ahead'],
  wrong: ['Letters that jump instead of sliding', 'A whole map in the corner (that is a minimap)'],
  searches:
    'skyrim heading direction north strip top of screen bearing navigation which way am i facing pubg hud',
  confusedWith: ['minimap', 'objective-marker', 'off-screen-indicator'],
  order: 74,
  picture: {
    kind: 'motion',
    background: '#e9c58d',
    loop: 5,
    still: 1.4,
    frames: [0.2, 1, 1.9, 2.9, 4.1],
    draw({ c }, time, on) {
      const heading = 45 + Math.sin((time / 5) * Math.PI * 2) * 62;
      const across = (degrees: number) => 380 + (((degrees - heading + 540) % 360) - 180) * 7;
      for (let i = 0; i < 36; i++) {
        const x = across(i * 10 + 4);
        if (Math.abs(x - 380) > 700) continue;
        shape(
          c,
          [
            [x - 110, 400],
            [x, 230 + scatter(i) * 90],
            [x + 110, 400],
          ],
          i % 2 ? '#c98f62' : '#d5a071',
        );
      }
      rect(c, -900, 390, 3000, 900, '#9a6a45');
      const goalX = across(80);
      rect(c, goalX - 30, 190, 60, 212, '#6a4a7a');
      shape(
        c,
        [
          [goalX - 42, 192],
          [goalX, 120],
          [goalX + 42, 192],
        ],
        '#d9486a',
      );
      for (let i = 0; i < 36; i++) if (scatter(i + 60) > 0.5) tree(c, across(i * 10), 440, 120, '#6f8a4a');
      if (!on) return;
      rect(c, 90, 30, 580, 74, '#17130fd0', 14);
      c.save();
      c.beginPath();
      c.rect(100, 30, 560, 74);
      c.clip();
      const strip = (degrees: number) => 380 + (((degrees - heading + 540) % 360) - 180) * 4.6;
      for (let d = 0; d < 360; d += 15) if (d % 45) rect(c, strip(d) - 2, 56, 4, 22, '#ffffff90');
      for (const [d, name] of [
        [0, 'N'],
        [45, 'NE'],
        [90, 'E'],
        [135, 'SE'],
        [180, 'S'],
        [225, 'SW'],
        [270, 'W'],
        [315, 'NW'],
      ] as const)
        write(c, name, strip(d), 68, name.length > 1 ? 30 : 48, name === 'N' ? '#ff6a55' : '#fff');
      shape(
        c,
        [
          [strip(80), 38],
          [strip(80) + 13, 53],
          [strip(80), 68],
          [strip(80) - 13, 53],
        ],
        '#ffe14a',
      );
      c.restore();
      shape(
        c,
        [
          [368, 112],
          [392, 112],
          [380, 96],
        ],
        '#ffe14a',
      );
    },
  },
});
