import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, shape, tree, house, type Point } from '../../pictures/sketch';

export default defineWord({
  name: 'Split screen',
  summary: 'Each player gets half the screen',
  meaning:
    'The screen is divided so each player has a view of their own and can go wherever they like. A clear line separates the halves.',
  ask: 'Add split screen: give each player an equal part of the screen with their own camera and interface, divided by a thin line. Merge into one view when the players are close together if possible.',
  right: ['Both players are always visible, however far apart', 'Each half has its own health and score'],
  wrong: ['One player leaving the shared view', 'Text too small to read in half the space'],
  searches:
    'couch co-op two players local multiplayer divided mario kart halves side by side views it takes two versus',
  confusedWith: ['zoom-to-fit', 'minimap'],
  order: 120,
  picture: {
    kind: 'motion',
    background: '#20242e',
    loop: 4,
    still: 2.4,
    frames: [0.3, 1.1, 1.9, 2.7, 3.6],
    draw({ c, block }, time, on) {
      const spots: Point[] = [
        [380 - time * 190, 400],
        [470 + time * 190, 400],
      ];
      const world = (view: number) => {
        rect(c, view - 900, -100, 2600, 900, '#8bcbe8');
        for (let i = -6; i < 12; i++)
          shape(
            c,
            [
              [i * 230 - 190, 420],
              [i * 230, 180 + scatter(i + 20) * 90],
              [i * 230 + 190, 420],
            ],
            i < 1 ? '#c6a0d8' : '#7fb7a8',
          );
        rect(c, view - 900, 400, 2600, 600, '#4a8a55');
        for (let i = -9; i < 18; i++)
          i < 3 ? tree(c, i * 150 + 40, 404, 150, '#c2559a') : house(c, i * 150 + 40, 404, 90);
        block(...spots[0]!, { size: 78 });
        block(...spots[1]!, { size: 78, color: '#63b4ff' });
      };
      if (!on) {
        c.save();
        c.translate(380 - spots[0]![0], 0);
        world(spots[0]![0]);
        c.restore();
      } else {
        for (const [i, [x]] of spots.entries()) {
          c.save();
          c.beginPath();
          c.rect(i ? 380 : -900, -200, 1280, 1000);
          c.clip();
          c.translate((i ? 570 : 190) - x, 0);
          world(x);
          c.restore();
        }
        rect(c, 374, -200, 12, 1000, '#0d0f14');
      }
    },
  },
});
