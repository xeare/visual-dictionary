import { defineWord } from '../../dictionary/word';
import { rect, disc, hoop, write } from '../../pictures/sketch';

export default defineWord({
  name: 'Quick-time event',
  summary: 'Press the shown button in time',
  meaning:
    'During a dramatic moment a big button appears with a shrinking ring. Press it before the ring closes and the hero succeeds; miss it and they do not. Often shortened to QTE.',
  ask: 'Add a quick-time event: show one large button with a ring closing over about 1 second, and answer the press at once, green for success or red for a miss. Offer an easy mode.',
  right: ['The time left is visible as a ring', 'An instant answer on success or failure'],
  wrong: ['Pressing with no sign of when', 'Tiny buttons in a corner', 'Instant death on every miss'],
  searches:
    'qte cutscene press x not to die shrinking circle timed button prompt god of war shenmue mash reaction',
  confusedWith: ['button-prompt', 'parry', 'cooldown-sweep'],
  order: 79,
  picture: {
    kind: 'motion',
    background: '#2b2f3f',
    loop: 3.4,
    still: 1.2,
    frames: [0.3, 0.7, 1.1, 1.62, 2.6],
    draw({ c, block, mix, clamp }, time, on) {
      rect(c, -900, 440, 3000, 900, '#161823');
      const press = 1.4;
      const success = on && time > press;
      const rolls = clamp((time - 0.2) / 1.5);
      const jump = success ? Math.sin(clamp((time - press) / 0.75) * Math.PI) * 260 : 0;
      const hit = !on && time > 1.56;
      const bx = time > 1.7 ? mix(330, -200, clamp((time - 1.7) / 0.6)) : mix(820, 330, rolls);
      block(210, 440 - jump, { size: 96, stretch: hit ? 0.3 : 1 });
      disc(c, bx, 340, 100, '#7f746c');
      c.save();
      c.translate(bx, 340);
      c.rotate(bx / 100);
      for (const [x, y, r] of [
        [-40, -30, 22],
        [30, 40, 28],
        [40, -40, 16],
      ] as const)
        disc(c, x, y, r, '#655b54');
      c.restore();
      if (on && time > 0.35 && time < 2.1) {
        const left = clamp(1 - (time - 0.4) / 1.05);
        const good = time > press;
        c.save();
        c.globalAlpha = clamp((2.1 - time) / 0.3);
        c.translate(450, 150);
        const pop = good ? 1 + 0.35 * Math.exp(-(time - press) * 9) : 1;
        c.scale(pop, pop);
        if (!good) hoop(c, 0, 0, 62 + left * 80, 12, '#ffe066');
        disc(c, 0, 0, 62, '#fff');
        disc(c, 0, 0, 53, good ? '#35c96b' : '#3f7fe8');
        write(c, good ? '✓' : 'X', 0, 4, 70);
        c.restore();
      }
    },
  },
});
