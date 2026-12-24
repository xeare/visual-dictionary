import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Camera look-ahead',
  summary: "Shows more of where you're going",
  meaning:
    'The camera shifts in the direction you move or aim, so you see more of what is coming and less of what is behind you.',
  ask: 'Add camera look-ahead: slide the view smoothly toward the direction of movement, up to about a quarter of the screen, and ease back when stopping.',
  right: ['The player sits off-center, away from the way they run', 'It glides over when they turn around'],
  wrong: ['The view snapping over at every tap', 'The player pushed to the edge of the screen'],
  searches:
    "camera lead player off center see ahead side scroller platformer can't see enemies coming late reaction view",
  confusedWith: ['lead-room', 'follow-camera', 'anticipation', 'camera-deadzone'],
  order: 110,
  picture: {
    kind: 'motion',
    background: '#14324a',
    loop: 6,
    still: 1.7,
    frames: [0.15, 0.8, 1.7, 3.3, 4.7],
    draw({ c, block, floor, ease }, time, on) {
      // Runs right for three seconds, then left
      const ground = 430;
      const x = time < 3 ? time * 330 : (6 - time) * 330;
      const lead = time < 3 ? ease((time - 0.1) / 1) * 2 - 1 : 1 - ease((time - 3.1) / 1) * 2;
      const view = x + (on ? lead * 165 : 0);
      c.save();
      c.beginPath();
      c.rect(60, 70, 640, 390);
      c.clip();
      c.fillStyle = '#5fb4d8';
      c.fillRect(60, 70, 640, 390);
      c.translate(380 - view, 0);
      for (let i = -6; i < 14; i++) {
        c.fillStyle = '#3f8fb4';
        c.beginPath();
        c.moveTo(i * 210 - 130, ground);
        c.lineTo(i * 210, 230 + ((i * 53) % 60));
        c.lineTo(i * 210 + 130, ground);
        c.fill();
      }
      floor(ground);
      for (let i = -4; i < 12; i++) {
        c.fillStyle = '#2c6b3f';
        c.fillRect(i * 170 + 40, ground - 30, 26, 30);
      }
      // Coins to run for
      c.fillStyle = '#ffd75e';
      for (let i = -5; i < 13; i++) {
        if (i % 3 === 0) continue;
        c.beginPath();
        c.ellipse(i * 118, ground - 150, 15, 21, 0, 0, 7);
        c.fill();
      }
      // Faces the way it runs
      c.save();
      c.translate(x, 0);
      if (time >= 3) c.scale(-1, 1);
      block(0, ground - Math.abs(Math.sin(time * 9)) * 16, { size: 78 });
      c.restore();
      c.restore();
      c.strokeStyle = '#fff';
      c.lineWidth = 7;
      c.strokeRect(60, 70, 640, 390);
      if (on) {
        // The space ahead
        const player = 380 + (x - view);
        const ahead = lead > 0;
        c.fillStyle = '#fff3';
        c.fillRect(ahead ? player + 45 : 64, 74, ahead ? 696 - player - 45 : player - 45 - 64, 382);
      }
    },
  },
});
