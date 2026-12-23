import { defineWord } from '../../dictionary/word';
import {
  drawBurst,
  drawFighter,
  fighterColors,
  fighterPoints,
  scatter,
  stanceAt,
  stances,
  type Stance,
} from '../../pictures/fight';

export default defineWord({
  name: 'Charge attack',
  summary: 'Hold, power builds, huge blow',
  meaning:
    'You hold the button and the attacker stays wound up while power visibly gathers. Letting go releases a much bigger blow. The longer you hold, the stronger it gets, up to a limit.',
  ask: 'Add a charge attack: while the button is held, keep the wind-up pose with growing glow, gathering sparks and trembling; on release, strike much harder. Show clearly when it is full.',
  right: ['The glow grows for as long as you hold', 'The release is far bigger than a normal hit'],
  wrong: [
    'Holding the button changes nothing you can see',
    'An enemy warning you of its attack (that is a telegraph)',
  ],
  searches:
    'hold button power up build energy release big hit glow charging charged heavy attack strong mega buster smash attack gather sparks shaking',
  confusedWith: ['telegraphing', 'anticipation', 'hyper-armor'],
  order: 45,
  picture: {
    kind: 'motion',
    background: '#1c2566',
    loop: 3.4,
    still: 1.45,
    frames: [0.2, 0.75, 1.45, 1.68, 1.95],
    draw(pen, time, on) {
      const { c, floor, button, ease, mix, clamp } = pen;
      const [ground, size, sword] = [410, 1, 140];
      const [held, release, lands] = [0.4, 1.55, 1.63];
      floor(ground);
      const charged: Stance = {
        ...stances.windUp,
        hip: 84,
        lean: -0.2,
        feet: [
          [46, 0],
          [-60, 0],
        ],
        hands: [
          [-68, -6],
          [44, -8],
        ],
        sword: 2.62,
      };
      const pose = stanceAt(
        [
          [on ? held - 0.1 : release - 0.16, stances.guard],
          [on ? held + 0.25 : release - 0.02, on ? charged : stances.windUp],
          [release, on ? charged : stances.windUp],
          [lands, stances.strike, 'fast'],
          [2.3, stances.strike],
          [2.9, stances.guard],
        ],
        time,
      );
      const power = on ? clamp((time - held) / (release - held - 0.2)) : 0;
      const charging = on && time > held && time < release;
      const shake = charging ? Math.sin(time * 95) * 4 * power : 0;
      const x = 240;
      // Struck: a flinch, or a flight across the screen
      const since = time - lands;
      const back = ease((time - 2.75) / 0.55);
      const flight = on ? clamp(since / 0.5) : 0;
      const shove = since > 0 && !on ? 26 * (1 - (1 - clamp(since / 0.25)) ** 3) : 0;
      const enemy = mix(500 + 92 * flight + shove, 500, back);
      const lift = Math.sin(flight * Math.PI) * 110;
      const target = on
        ? stanceAt(
            [
              [lands, stances.guard],
              [lands + 0.06, stances.flying, 'fast'],
              [lands + 0.4, stances.flying],
              [lands + 0.52, stances.down],
              [2.65, stances.down],
              [3.2, stances.guard],
            ],
            time,
          )
        : stanceAt(
            [
              [lands, stances.guard],
              [lands + 0.05, stances.hurt, 'fast'],
              [2, stances.hurt],
              [2.4, stances.guard],
            ],
            time,
          );
      const { tip, hand } = fighterPoints(x + shake, ground, pose, { size, sword });
      const middle = [(tip[0] + hand[0]) / 2, (tip[1] + hand[1]) / 2] as const;
      if (charging) {
        const glow = c.createRadialGradient(middle[0], middle[1], 10, middle[0], middle[1], 60 + 130 * power);
        glow.addColorStop(0, '#7df3ff');
        glow.addColorStop(0.35, '#4ab8ffaa');
        glow.addColorStop(1, '#4ab8ff00');
        c.fillStyle = glow;
        c.fillRect(0, 0, 760, 520);
        // Sparks pulled in toward the blade
        for (let i = 0; i < 22; i++) {
          const part = (time * 1.6 + scatter(i)) % 1;
          const angle = scatter(i + 40) * Math.PI * 2;
          const far = (1 - part) * (110 + 90 * power) + 22;
          const at = (r: number) =>
            [middle[0] + Math.cos(angle) * r, middle[1] + Math.sin(angle) * r] as const;
          c.globalAlpha = part * (0.3 + 0.7 * power);
          c.strokeStyle = '#d8fbff';
          c.lineWidth = 6;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(...at(far));
          c.lineTo(...at(far + 26));
          c.stroke();
        }
        c.globalAlpha = 1;
      }
      drawFighter(pen, enemy, ground - lift, target, {
        facing: -1,
        size,
        sword: 0,
        colors: fighterColors.purple,
        hurt: since > 0 && time < (on ? 2.9 : 2.1),
      });
      drawFighter(pen, x + shake, ground, pose, {
        size,
        sword,
        swordColor: power > 0.3 && time < 2.4 ? '#a8f6ff' : '#eef4f7',
      });
      if (since > 0 && since < 0.3) {
        const fade = 1 - since * 1.6;
        if (on) {
          drawBurst(pen, 500, 220, 235 * fade, '#4ab8ff', 13);
          drawBurst(pen, 500, 220, 150 * fade, '#ffffff', 11);
        } else drawBurst(pen, 474, 250, 58 * fade);
      }
      button(
        110,
        456,
        on
          ? clamp((time - held + 0.05) * 14) * (time < release ? 1 : 0)
          : time > release - 0.16 && time < release
            ? 1
            : 0,
      );
    },
  },
});
