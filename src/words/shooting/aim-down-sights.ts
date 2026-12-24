import { defineWord } from '../../dictionary/word';
import { scatter } from '../../pictures/fight';
import { rect, disc, tree } from '../../pictures/sketch';

export default defineWord({
  name: 'Aim down sights',
  summary: 'Gun rises to your eye',
  meaning:
    'Holding the aim button lifts the weapon so you look along its sights. The view zooms in a little and shots become more exact, but you move slower and see less around you. Often shortened to ADS.',
  ask: 'Add aim down sights: over about 0.2 seconds bring the sights to the exact center, narrow the field of view by about 20 percent, slow movement and tighten the spread. Reverse it on release.',
  right: ['The front sight ends exactly on the target', 'The zoom and the gun arrive together'],
  wrong: [
    'A gun that blocks the target',
    'A black scope circle for every weapon',
    'Instant snapping with no movement',
  ],
  searches: 'ads iron sights zoom in right click scope aiming call of duty hold to aim shoulder weapon focus',
  confusedWith: ['first-person', 'crosshair-bloom', 'focal-length'],
  order: 56,
  picture: {
    kind: 'motion',
    background: '#93b7c8',
    loop: 3.4,
    still: 1.6,
    frames: [0.3, 0.72, 0.85, 1.6, 2.9],
    draw({ c, ease, mix }, time, on) {
      const aim = on ? ease((time - 0.6) / 0.3) - ease((time - 2.5) / 0.3) : 0;
      const zoom = 1 + aim * 0.55;
      c.save();
      c.translate(380, 230);
      c.scale(zoom, zoom);
      rect(c, -900, -700, 1800, 760, '#b9d9e6');
      rect(c, -900, 60, 1800, 900, '#7d9468');
      for (const x of [-320, -190, 250, 390]) tree(c, x, 70, 150 + scatter(x) * 50, '#5f8a5c');
      rect(c, -8, 40, 16, 60, '#6b4a30');
      for (const [r, color] of [
        [54, '#f4f4f4'],
        [42, '#e2483a'],
        [29, '#f4f4f4'],
        [15, '#e2483a'],
      ] as const)
        disc(c, 0, 0, r, color);
      c.restore();
      c.save();
      c.translate(mix(585, 380, aim), mix(420, 296, aim) + Math.sin(time * 3) * 4 * (1 - aim));
      c.rotate(mix(-0.34, 0, aim));
      rect(c, -92, 150, 184, 400, '#d9a066', 40);
      rect(c, -58, 28, 116, 420, '#23272f', 12);
      rect(c, -46, 14, 92, 60, '#343a45', 8);
      rect(c, -44, -44, 17, 64, '#15181e', 4);
      rect(c, 27, -44, 17, 64, '#15181e', 4);
      rect(c, -6, -66, 12, 76, '#15181e', 4);
      disc(c, 0, -66, 9, '#ff7a3c');
      c.restore();
    },
  },
});
