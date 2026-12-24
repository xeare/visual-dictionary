import { defineWord } from '../../dictionary/word';
import { rect, line, shape, disc } from '../../pictures/sketch';

export default defineWord({
  name: 'Camera collision',
  summary: 'Camera moves in front of walls',
  meaning:
    'When a wall would come between the camera and the character, the camera slides forward to the near side of the wall, so you never lose sight of them.',
  ask: 'Add camera collision: cast a small sphere from the character to the camera, move the camera in front of anything it hits immediately, and ease back out slowly once it is clear.',
  right: ['The character is always visible', 'It pulls in fast and eases back slowly'],
  wrong: [
    'A wall filling the screen',
    'Looking through the inside of a wall',
    'The camera popping in and out behind thin poles',
  ],
  searches:
    "camera occlusion wall blocks view camera goes through wall spring arm third person can't see character stuck behind pillar",
  confusedWith: ['clipping', 'follow-camera', 'dithered-fade'],
  order: 56,
  picture: {
    kind: 'motion',
    background: '#a9b8a0',
    loop: 4,
    still: 1.9,
    frames: [0.2, 0.9, 1.9, 2.9, 3.7],
    draw({ c, block, ease, mix }, time, on) {
      const ground = 450;
      rect(c, -900, ground, 3000, 900, '#4d5a48');
      rect(c, -900, -300, 1090, 750, '#3a4238');
      const bricks = (x: number, y: number, columns: number, rows: number) => {
        rect(c, x, y, columns * 40, rows * 25, '#e0c7b0');
        for (let i = 0; i < columns; i++)
          for (let j = 0; j < rows; j++) rect(c, x + i * 40 + 2, y + j * 25 + 2, 36, 21, '#b5583c', 3);
      };
      bricks(190, -50, 1, 20);
      const x = mix(620, 340, ease((time - 0.3) / 1) - ease((time - 2.6) / 1));
      const wanted = x - 300;
      const at = on ? Math.max(wanted, 268) : wanted;
      const eye = [at, 330] as const;
      const blocked = at < 230;
      shape(
        c,
        [
          [eye[0], eye[1]],
          [x - 20, 350],
          [x - 20, 450],
        ],
        blocked ? '#ff5a4540' : '#fff6b070',
      );
      line(
        c,
        [
          [eye[0], eye[1]],
          [x - 34, 400],
        ],
        6,
        blocked ? '#ff5a45' : '#ffffff',
        [2, 14],
      );
      block(x, ground, { size: 92 });
      // The camera
      rect(c, at - 62, 304, 58, 46, '#17191f', 8);
      shape(
        c,
        [
          [at - 10, 326],
          [at + 14, 308],
          [at + 14, 346],
        ],
        '#17191f',
      );
      disc(c, at - 48, 296, 15, '#17191f');
      disc(c, at - 20, 296, 15, '#17191f');
      // What it sees
      c.save();
      c.beginPath();
      c.roundRect(450, 10, 280, 190, 12);
      c.fillStyle = '#c8dbe6';
      c.fill();
      c.clip();
      if (blocked) bricks(446, 6, 8, 8);
      else {
        rect(c, 440, 150, 300, 80, '#7c8f74');
        block(590, 180, { size: Math.min(150, 23000 / (x - at)) });
      }
      c.restore();
      c.strokeStyle = '#17191f';
      c.lineWidth = 9;
      c.beginPath();
      c.roundRect(450, 10, 280, 190, 12);
      c.stroke();
    },
  },
});
