import { defineWord } from '../../dictionary/word';

const [loop, noticed, sure, ground] = [3.6, 0.8, 1.7, 440];

export default defineWord({
  name: 'Alert icon',
  summary: 'A "!" pops up when spotted',
  meaning:
    'A mark over an enemy\'s head shows what it knows: a yellow "?" when it hears something, a red "!" when it has seen you. You always know why it started chasing.',
  ask: 'Add an alert icon: pop a yellow "?" above the enemy when it is suspicious and a red "!" when it spots the player, each popping in over about 100 ms, before it attacks.',
  right: ['"?" and "!" look different at a glance', 'The mark comes before the chase'],
  wrong: [
    'The enemy charges with no warning',
    'The mark stays up through the whole fight',
    'A wedge on the floor (that is a vision cone)',
  ],
  searches:
    'exclamation mark metal gear solid sound spotted you question mark suspicious enemy noticed me above head aggro stealth detection emote',
  confusedWith: ['vision-cone', 'telegraphing', 'objective-marker', 'hearing-radius', 'speech-bubble'],
  order: 73,
  picture: {
    kind: 'motion',
    background: '#3a5a96',
    loop,
    still: 1.95,
    frames: [0.4, 1.1, 1.9, 2.35, 2.7],
    draw(pen, time, on) {
      const { c, block, floor, ease, mix } = pen;
      floor(ground);
      // The player leans out from behind a bush
      const out = ease((time - 0.5) / 0.3) * 0.45 + ease((time - 1.4) / 0.3) * 0.55;
      const home = ease((time - 3.1) / 0.4);
      const x = mix(96, 236, out * (1 - home));
      block(x, ground, { size: 92 });
      c.fillStyle = '#2f8a4a';
      for (const [bx, by, r] of [
        [50, 400, 66],
        [120, 386, 60],
        [20, 440, 60],
        [150, 430, 44],
      ] as const) {
        c.beginPath();
        c.arc(bx, by, r, 0, 7);
        c.fill();
      }
      c.fillStyle = '#2b426e';
      c.fillRect(-900, ground, 3000, 200);
      // The guard looks away, glances back, then charges
      const charge = ease((time - 2.2) / 0.6) * (1 - home);
      const guard = mix(560, 400, charge);
      const facesPlayer = time > noticed + 0.15 && home < 0.5;
      const hop = time > sure && time < sure + 0.24 ? Math.sin(((time - sure) / 0.24) * Math.PI) * 26 : 0;
      c.save();
      c.translate(guard, ground - hop);
      c.scale(facesPlayer ? -1 : 1, 1);
      block(0, 0, { size: 126, color: '#c86be0', lean: 0.24 * Math.sin(charge * Math.PI) });
      c.restore();
      if (!on) return;
      const mark = (text: string, color: string, since: number, size: number) => {
        const grown = since < 0.12 ? mix(0.3, 1.25, since / 0.12) : mix(1.25, 1, ease((since - 0.12) / 0.12));
        c.save();
        c.translate(guard, ground - 172 - hop);
        c.scale(grown, grown);
        c.font = `900 ${size}px "Arial Black", system-ui, sans-serif`;
        c.textAlign = 'center';
        c.lineJoin = 'round';
        c.lineWidth = 22;
        c.strokeStyle = '#17130f';
        c.strokeText(text, 0, 0);
        c.fillStyle = color;
        c.fillText(text, 0, 0);
        c.restore();
      };
      if (time > noticed && time < sure) mark('?', '#ffd23c', time - noticed, 150);
      else if (time >= sure && time < 3) mark('!', '#ff4a35', time - sure, 190);
    },
  },
});
