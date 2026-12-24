import { defineWord } from '../../dictionary/word';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

const [loop, homeX, homeY, reach] = [4.4, 215, 270, 262];

export default defineWord({
  name: 'Leash range',
  summary: 'Gives up the chase and returns',
  meaning:
    'An enemy only chases so far from its home. Past that distance it stops, turns round and walks back, so it never follows you across the whole map.',
  ask: 'Give enemies a leash range: chase the player only within a set distance of their home spot, then stop, pause about half a second, and walk back while recovering health.',
  right: ['It stops at the same distance every time', 'It walks home, facing the way it goes'],
  wrong: [
    'It follows you forever across the map',
    'It snaps back home in an instant',
    'It gives up while you are still right next to it',
  ],
  searches:
    'enemy chases forever stop following me aggro range deaggro reset go back home mmo tether pull boundary territory camp',
  confusedWith: ['patrol-path', 'kiting', 'last-known-position', 'safe-room'],
  order: 76,
  picture: {
    kind: 'motion',
    background: '#7a3a2c',
    loop,
    still: 1.55,
    frames: [0.35, 0.95, 1.55, 2.3, 3.1],
    draw(pen, time, on) {
      const { c, ease, mix, clamp } = pen;
      drawTiles(pen);
      if (on) {
        c.fillStyle = '#ffffff20';
        c.strokeStyle = '#fff';
        c.lineWidth = 6;
        c.setLineDash([20, 16]);
        c.beginPath();
        c.arc(homeX, homeY, reach, 0, 7);
        c.fill();
        c.stroke();
        c.setLineDash([]);
      }
      // Its camp: a fire in a ring of stones
      c.fillStyle = '#4a4440';
      for (let i = 0; i < 9; i++) {
        c.beginPath();
        c.arc(homeX - 80 + Math.cos(i * 0.7) * 38, homeY + Math.sin(i * 0.7) * 38, 12, 0, 7);
        c.fill();
      }
      c.fillStyle = '#ff9a2e';
      c.beginPath();
      c.arc(homeX - 80, homeY, 22 + Math.sin(time * 9) * 2, 0, 7);
      c.fill();
      c.fillStyle = '#ffe27a';
      c.beginPath();
      c.arc(homeX - 80, homeY, 11, 0, 7);
      c.fill();
      const fled = time * 250;
      const again = ease((time - 4) / 0.35);
      const player = 390 + fled;
      const chase = Math.max(0, time - 0.15) * 230;
      const edge = homeX + reach - 20;
      const stop = (edge - homeX) / 230 + 0.15;
      const returning = clamp((time - stop - 0.55) / 1.7);
      let x = homeX + chase;
      let facing = 0;
      if (on && time > stop) {
        x = mix(edge, homeX, returning);
        facing = Math.PI * (ease((time - stop - 0.3) / 0.25) + ease((time - stop - 2.25) / 0.3));
      }
      if (!on && again > 0) x = homeX;
      if (on)
        for (const back of [70, 130])
          if (x - back > homeX - 1 && time < stop)
            drawFromAbove(pen, x - back, homeY, 0, { size: 48, color: '#b45be0', alpha: 0.25 });
      const alpha = !on && again > 0 ? again * 0.99 : 1;
      drawFromAbove(pen, x, homeY, facing, { size: 50, color: '#b45be0', alpha });
      if (player < 860) drawFromAbove(pen, player, homeY, 0, { size: 42 });
      else if (again > 0) drawFromAbove(pen, 390, homeY, 0, { size: 42, alpha: again * 0.99 });
    },
  },
});
