import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Trail',
  summary: 'A ribbon follows the motion',
  meaning:
    'A fading streak is left behind something fast, showing the path it took. Common on swords and dashes.',
  ask: 'Add a trail: a ribbon that follows the exact path of the motion, thinning and fading toward the tail.',
  right: ['Fades and thins toward the tail', 'Follows the exact path'],
  wrong: ['Separate bits flying off (that is particles)', 'A trail that never fades'],
  searches: 'ribbon streak sword slash swoosh swish dash speed tail light trail smear fast',
  confusedWith: [
    'slash-arc',
    'particles',
    'motion-blur',
    'smear-frame',
    'afterimage',
    'speed-lines',
    'bullet-tracer',
    'ghosting',
  ],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#3b2f7f',
    loop: 2.6,
    still: 0.66,
    frames: [0.3, 0.55, 0.8, 1.05, 1.3],
    draw({ c, block }, time, on) {
      const path = (t: number): [number, number] => {
        const angle = (t * Math.PI * 4) / 2.6;
        return [380 + Math.cos(angle) * 235, 262 + Math.sin(angle * 2) * 130];
      };
      const pieces = 34;
      for (let i = pieces; on && i > 0; i--) {
        const fresh = 1 - i / pieces;
        c.strokeStyle = `rgba(${120 + 135 * fresh}, ${200 + 30 * fresh}, 255, ${0.12 + 0.8 * fresh})`;
        c.lineWidth = 6 + 70 * fresh;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(...path(time - i * 0.017));
        c.lineTo(...path(time - (i - 1) * 0.017));
        c.stroke();
      }
      const [x, y] = path(time);
      block(x, y + 44, { size: 88 });
    },
  },
});
