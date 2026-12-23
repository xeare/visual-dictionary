import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Hit flash',
  summary: 'Turns white when hit',
  meaning: 'The thing that got hit turns solid white for a split second, so you can tell the hit landed.',
  ask: 'Add a hit flash: turn the thing that got hit solid white for about a tenth of a second.',
  right: ['The whole shape goes one bright color', 'Over in about a tenth of a second'],
  wrong: ['The whole screen flashing', 'A glow around it (that is bloom)'],
  searches: 'white flash blink damage hurt hit feedback enemy impact flicker',
  confusedWith: [
    'hit-stop',
    'telegraphing',
    'impact-frame',
    'knockback',
    'invincibility-frames',
    'hit-reaction',
    'delayed-health-bar',
    'parry-flash',
    'hit-spark',
    'damage-flash',
  ],
  order: 40,
  picture: {
    kind: 'motion',
    background: '#2f6b3a',
    loop: 1.3,
    still: 0.55,
    frames: [0.3, 0.47, 0.53, 0.62, 0.85],
    draw({ c, block, floor, mix }, time, on) {
      const impact = 0.5;
      const since = Math.max(0, time - impact);
      const flashing = on && time > impact && time < impact + 0.18;
      floor(430);
      if (time < impact) {
        c.fillStyle = '#ffe08a';
        c.beginPath();
        c.ellipse(mix(200, 480, time / impact), 362, 24, 13, 0, 0, 7);
        c.fill();
      }
      block(150, 430, { size: 100 });

      const x = 540 + 34 * Math.exp(-5 * since) * Math.min(1, since * 20);
      const enemy = (color: string, eyes: boolean) => {
        const [w, h] = [74, 128];
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(x - w, 430);
        c.lineTo(x - w, 430 - h * 0.6);
        c.quadraticCurveTo(x - w, 430 - h, x - w * 0.45, 430 - h);
        c.lineTo(x - w * 0.62, 430 - h * 1.28);
        c.lineTo(x - w * 0.1, 430 - h);
        c.lineTo(x + w * 0.1, 430 - h);
        c.lineTo(x + w * 0.62, 430 - h * 1.28);
        c.lineTo(x + w * 0.45, 430 - h);
        c.quadraticCurveTo(x + w, 430 - h, x + w, 430 - h * 0.6);
        c.lineTo(x + w, 430);
        c.fill();
        if (!eyes) return;
        c.fillStyle = '#17130f';
        for (const side of [-0.42, 0.12]) {
          c.beginPath();
          c.ellipse(x + w * side, 430 - h * 0.62, 8, 11, 0, 0, 7);
          c.fill();
        }
      };
      enemy(flashing ? '#fff' : '#c86be0', !flashing);
    },
  },
});
