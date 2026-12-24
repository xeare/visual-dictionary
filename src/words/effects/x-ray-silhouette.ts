import { defineWord } from '../../dictionary/word';
import { drawFighter, stances, type Stance } from '../../pictures/fight';
import { walkingFeet } from '../../pictures/figure';

const flat: [string, string, string] = ['#38e8ff', '#38e8ff', '#38e8ff'];

export default defineWord({
  name: 'X-ray silhouette',
  summary: 'Flat shape shows through walls',
  meaning:
    'When a wall hides a character, the hidden part is drawn on top as a flat, single-color shape. You always know where they are, and that they are behind something.',
  ask: 'Add an x-ray silhouette: draw only the hidden part of the character through walls as one flat color with no shading, and draw visible parts normally.',
  right: ['Flat color only where something hides them', 'Normal the moment they step out'],
  wrong: [
    'Losing the player behind a building',
    'The wall itself fading away (that is a dithered fade)',
    'The whole character tinted all the time',
  ],
  searches:
    'see through walls behind building hidden character occluded wallhack outline player lost behind tree roof top down camera blocked',
  confusedWith: [
    'silhouette',
    'outline-highlight',
    'dithered-fade',
    'readable-silhouette',
    'hologram',
    'cutaway',
  ],
  order: 148,
  picture: {
    kind: 'motion',
    background: '#c98f4e',
    loop: 3.6,
    still: 1.75,
    frames: [0.9, 1.34, 1.79, 2.29, 2.9],
    draw(pen, time, on) {
      const { c, floor } = pen;
      const ground = 452;
      floor(ground);
      const travelled = (time / 3.6) * 1040;
      const x = -190 + travelled;
      const [near, far] = walkingFeet(travelled / 1.12, 94);
      const swing = Math.sin((travelled / 1.12 / 94) * Math.PI) * 34;
      const stance: Stance = {
        ...stances.run,
        hip: 106,
        lean: 0.24,
        feet: [
          [near!.x - travelled / 1.12, near!.lift * 30],
          [far!.x - travelled / 1.12, far!.lift * 30],
        ],
        hands: [
          [40 + swing * 0.4, -40],
          [swing, -62],
        ],
        sword: 0.75,
      };
      const size = 1.12;
      drawFighter(pen, x, ground, stance, { size });
      // The wall in front of them
      const [left, right, top] = [205, 570, 92];
      c.fillStyle = '#6d3b34';
      c.fillRect(left, top, right - left, 392);
      c.fillStyle = '#7f4a3f';
      for (let row = 0; row < 11; row++)
        for (let i = -1; i < 7; i++) {
          const from = Math.max(left, left + i * 62 + (row % 2) * 31);
          const to = Math.min(right, left + i * 62 + (row % 2) * 31 + 57);
          if (to > from) c.fillRect(from, top + 4 + row * 35.4, to - from, 30);
        }
      c.fillStyle = '#4b2622';
      c.fillRect(left - 16, top - 26, right - left + 32, 30);
      if (!on) return;
      c.save();
      c.beginPath();
      c.rect(left, top, right - left, 392);
      c.clip();
      drawFighter(pen, x, ground, stance, { size, colors: flat, swordColor: '#38e8ff' });
      c.restore();
    },
  },
});
