import { defineWord } from '../../dictionary/word';
import { drawBurst } from '../../pictures/fight';
import { rect, shape, hop, type Point } from '../../pictures/sketch';

export default defineWord({
  name: 'Spikes',
  summary: 'Sharp points that hurt on touch',
  meaning:
    'Rows of points that hurt anyone who touches them. Their shape says danger so clearly that no explanation is needed.',
  ask: 'Add spikes: sharp, high-contrast points in a clearly marked pit, with a hit area slightly smaller than they look, that hurt on touch and knock the player back.',
  right: ['They read as dangerous at a glance', 'Grazing the very tip is forgiven'],
  wrong: [
    'Being hurt before touching them',
    'Spikes that blend into the background',
    'Decoration that looks just as sharp but is harmless',
  ],
  searches: 'spike pit trap floor hazard sharp points instant death thorns super meat boy pointy damage tile',
  confusedWith: ['crusher', 'crumbling-platform'],
  order: 80,
  picture: {
    kind: 'motion',
    background: '#54718c',
    loop: 3,
    still: 1.02,
    frames: [0.2, 0.7, 1, 1.3, 2.2],
    draw(pen, time, on) {
      const { c, block, mix, clamp } = pen;
      rect(c, -900, 380, 1150, 900, '#22313f');
      rect(c, 520, 380, 1500, 900, '#22313f');
      rect(c, 240, 450, 290, 900, '#22313f');
      if (on)
        for (let i = 0; i < 9; i++)
          shape(
            c,
            [
              [250 + i * 30, 452],
              [265 + i * 30, 392],
              [280 + i * 30, 452],
            ],
            i % 2 ? '#e9f1f6' : '#c9d6df',
          );
      let at: Point = [mix(30, 200, clamp(time / 0.5)), 380];
      const touch = 1;
      if (time > 0.5) at = hop([200, 380], [385, on ? 400 : 450], 110, (time - 0.5) / 0.5);
      let hurt = false;
      if (time > touch) {
        if (on) {
          hurt = time < 2.1;
          at = hop([385, 400], [150, 380], 150, (time - touch) / 0.7);
        } else
          at =
            time < 1.7 ? [385 + (time - 1) * 120, 450] : hop([469, 450], [640, 380], 120, (time - 1.7) / 0.5);
      }
      if (on && time > touch && time < touch + 0.25) drawBurst(pen, 385, 396, 80, '#fff');
      block(at[0], at[1], { size: 68, color: hurt ? '#ff5a4a' : '#ffc93c', lean: hurt ? 0.25 : 0 });
    },
  },
});
