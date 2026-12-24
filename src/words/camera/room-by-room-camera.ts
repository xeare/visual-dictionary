import { defineWord } from '../../dictionary/word';
import { rect, disc } from '../../pictures/sketch';
import { drawFromAbove } from '../../pictures/top-down';

export default defineWord({
  name: 'Room-by-room camera',
  summary: 'View moves room by room',
  meaning:
    'The camera frames one whole room and stays still. When you walk through a door, it slides over to the next room and stops again, so each room is its own little stage.',
  ask: 'Use a room-by-room camera: lock the view to the current room, and on crossing a doorway slide to the next in about 0.4 seconds while the player is paused or carried along.',
  right: ['The room never moves while you are in it', 'A quick slide exactly at the doorway'],
  wrong: ['The next room half visible all the time', 'Sliding back and forth when standing in a doorway'],
  searches:
    'zelda screen transition flip screen celeste rooms camera locks slides to next screen one screen at a time binding of isaac',
  confusedWith: ['camera-deadzone', 'follow-camera', 'whip-pan'],
  order: 53,
  picture: {
    kind: 'motion',
    background: '#111018',
    loop: 4.6,
    still: 2,
    frames: [0.4, 1.5, 1.95, 2.5, 3.9],
    draw(pen, time, on) {
      const { c, ease, mix } = pen;
      const width = 640;
      const door = 60 + width;
      const crossing = 1.75;
      const x =
        time < crossing
          ? mix(150, door - 20, time / crossing)
          : time < 2.25
            ? mix(door - 20, door + 60, (time - crossing) / 0.5)
            : mix(door + 60, door + 500, (time - 2.25) / 2.3);
      const view = on ? width * ease((time - crossing) / 0.5) : x - 380;
      c.save();
      c.beginPath();
      c.rect(60, 60, width, 400);
      c.clip();
      c.translate(-view, 0);
      for (const [i, [floorColor, wall]] of (
        [
          ['#6f8fc4', '#2d3f66'],
          ['#c98a5a', '#6b3a24'],
          ['#7fae6a', '#35562c'],
        ] as const
      ).entries()) {
        const left = 60 + i * width;
        rect(c, left, 60, width, 400, wall);
        rect(c, left + 34, 94, width - 68, 332, floorColor);
        if (i) rect(c, left - 36, 215, 72, 100, floorColor);
        for (const [px, py] of [
          [150, 160],
          [490, 160],
          [150, 360],
          [490, 360],
        ] as const)
          i === 1 ? disc(c, left + px, py, 26, wall) : rect(c, left + px - 24, py - 24, 48, 48, wall, 8);
      }
      rect(c, 60 + width - 36, 215, 36, 100, '#6f8fc4');
      drawFromAbove(pen, x, 265, 0, { size: 30 });
      c.restore();
      c.strokeStyle = '#fff';
      c.lineWidth = 7;
      c.strokeRect(60, 60, width, 400);
    },
  },
});
