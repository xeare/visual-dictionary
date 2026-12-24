import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Follow camera',
  summary: 'Camera trails the player',
  meaning:
    'The camera moves with the player, a little behind, then catches up. It keeps them in view without feeling stiff.',
  ask: 'Add a follow camera: it trails slightly behind the player, then smoothly catches up and settles.',
  right: ['Player stays in view', 'Camera lags slightly, then settles'],
  wrong: ['The player leaving the frame', 'A camera locked rigidly to the player'],
  searches: 'follow camera chase track tracking smooth third person platformer side scroller lag',
  confusedWith: [
    'dolly-zoom',
    'ease-out',
    'lock-on-reticle',
    'parallax-scrolling',
    'camera-collision',
    'camera-deadzone',
    'orbit-camera',
    'over-the-shoulder',
    'room-by-room-camera',
    'zoom-to-fit',
  ],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#2b7a94',
    loop: 2.6,
    still: 1.2,
    frames: [0.2, 0.75, 1.05, 1.4, 2],
    draw({ c, width, height, block, floor, ease }, time, on) {
      const run = (t: number) => 1500 * ease((t - 0.3) / 1.7);
      const player = run(time);
      const camera = on ? run(time - 0.16) * 0.55 + run(time - 0.3) * 0.45 : 0;
      for (let i = -3; i < 16; i++) {
        const x = i * 190 - camera * 0.5 + 60;
        c.fillStyle = '#0003';
        c.beginPath();
        c.moveTo(x, 430);
        c.lineTo(x + 95, 250 + ((((i * 37) % 70) + 70) % 70));
        c.lineTo(x + 190, 430);
        c.fill();
      }
      floor(430);
      for (let i = -3; i < 24; i++) {
        const x = i * 130 - camera + 40;
        c.fillStyle = i % 2 ? '#ffffffcc' : '#ffffff66';
        c.fillRect(x, 446, 70, 14);
        c.fillStyle = '#17130f66';
        c.fillRect(x + 100, 350, 10, 80);
        c.fillRect(x + 70, 350, 70, 12);
      }
      const running = time > 0.3 && time < 1.7;
      block((on ? 330 : 170) + player - camera, 430, { size: 96, lean: running ? -0.16 : 0 });
      // Viewfinder corners
      c.strokeStyle = '#fff';
      c.lineWidth = 8;
      for (const [x, y, dx, dy] of [
        [34, 34, 70, 70],
        [width - 34, 34, -70, 70],
        [34, height - 34, 70, -70],
        [width - 34, height - 34, -70, -70],
      ] as const) {
        c.beginPath();
        c.moveTo(x + dx, y);
        c.lineTo(x, y);
        c.lineTo(x, y + dy);
        c.stroke();
      }
    },
  },
});
