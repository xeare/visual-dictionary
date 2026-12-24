import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Telegraphing',
  summary: 'Clear warning before an attack',
  meaning:
    'Obvious warning cues before an enemy attacks, such as a bright glint or a glowing danger zone on the floor. They show where and when the blow will land so the player has time to dodge or block.',
  ask: 'Telegraph enemy attacks: show a bright glint and a glowing ground danger zone for about 0.4 to 0.7 seconds before impact, matching the exact hit area, with no sudden unwarned strikes.',
  right: [
    'A bright glint or danger zone clearly marks where the blow will land',
    'Enough warning time to react before the strike hits',
  ],
  wrong: [
    'Attacks landing out of nowhere with no readable cue',
    'A ground warning zone that does not match the actual hit area',
    'Only a tiny pull-back with no clear warning (that is anticipation)',
  ],
  searches:
    'telegraph warning cue boss attack indicator danger zone red circle aoe parry glint flash unfair ambush readable dodge timing enemy windup tell wind-up',
  confusedWith: [
    'anticipation',
    'hit-flash',
    'hit-stop',
    'lock-on-reticle',
    'attack-marker',
    'charge-attack',
    'feint',
    'alert-icon',
    'crusher',
  ],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#22293a',
    loop: 2.4,
    still: 0.95,
    frames: [0.15, 0.62, 0.95, 1.24, 1.85],
    draw({ c, block, floor, ease, mix, clamp }, time, on) {
      const ground = 430;
      const bx = 475;
      const hoverBottom = 215;
      const [telegraphStart, strikeStart, impact, recoverStart, recoverEnd] = [0.35, 1.05, 1.2, 1.55, 2.15];

      floor(ground);

      // Boss position and slam squash (identical with and without telegraphing)
      let by = hoverBottom;
      let stretch = 1;
      if (time >= strikeStart && time < impact) {
        const fall = (time - strikeStart) / (impact - strikeStart);
        by = mix(hoverBottom, ground, fall * fall);
        stretch = 1 + 0.14 * fall;
      } else if (time >= impact && time < recoverStart) {
        by = ground;
        stretch = 1 - 0.16 * Math.exp(-18 * (time - impact));
      } else if (time >= recoverStart && time < recoverEnd) {
        by = mix(ground, hoverBottom, ease((time - recoverStart) / (recoverEnd - recoverStart)));
      }

      const charge = clamp((time - telegraphStart) / (strikeStart - telegraphStart));
      const inTelegraph = on && time >= telegraphStart && time < impact;
      const zoneAlpha = !on
        ? 0
        : time >= telegraphStart && time < impact
          ? Math.min(1, charge * 2.4)
          : time >= impact && time < impact + 0.34
            ? (1 - (time - impact) / 0.34) * 0.55
            : 0;

      const zoneW = 236;
      const zoneLeft = bx - zoneW / 2;
      const zoneRight = bx + zoneW / 2;

      // Ground danger zone and downward warning corridor (only when telegraphing is on)
      if (zoneAlpha > 0) {
        c.save();
        c.globalAlpha = zoneAlpha;

        // Vertical strike corridor from boss to floor
        if (by < ground - 12) {
          const beam = c.createLinearGradient(0, by, 0, ground);
          beam.addColorStop(0, 'rgba(255, 58, 46, 0.06)');
          beam.addColorStop(1, 'rgba(255, 58, 46, 0.38)');
          c.fillStyle = beam;
          c.fillRect(zoneLeft, by, zoneW, ground - by);

          c.strokeStyle = '#ff5442';
          c.lineWidth = 5;
          c.setLineDash([12, 10]);
          c.beginPath();
          c.moveTo(zoneLeft, by + 6);
          c.lineTo(zoneLeft, ground);
          c.moveTo(zoneRight, by + 6);
          c.lineTo(zoneRight, ground);
          c.stroke();
          c.setLineDash([]);

          // Downward warning chevrons
          const chevronColor = charge > 0.7 ? '#ffe280' : '#ff8c6b';
          c.strokeStyle = chevronColor;
          c.lineWidth = 9;
          c.lineCap = 'round';
          c.lineJoin = 'round';
          for (let i = 0; i < 2; i++) {
            const cy = mix(by + 40, ground - 56, (i * 0.5 + charge * 0.45) % 0.95);
            c.globalAlpha = zoneAlpha * (0.5 + 0.5 * charge);
            c.beginPath();
            c.moveTo(bx - 38, cy - 15);
            c.lineTo(bx, cy + 9);
            c.lineTo(bx + 38, cy - 15);
            c.stroke();
          }
          c.globalAlpha = zoneAlpha;
        }

        // Floor hazard pad with diagonal stripes
        const padTop = ground - 18;
        const padH = 34;
        c.save();
        c.beginPath();
        c.roundRect(zoneLeft, padTop, zoneW, padH, 8);
        c.fillStyle = 'rgba(255, 50, 40, 0.32)';
        c.fill();
        c.clip();

        c.strokeStyle = 'rgba(255, 118, 86, 0.52)';
        c.lineWidth = 10;
        for (let sx = zoneLeft - padH; sx < zoneRight + padH; sx += 26) {
          c.beginPath();
          c.moveTo(sx, padTop + padH + 4);
          c.lineTo(sx + padH + 6, padTop - 4);
          c.stroke();
        }

        // Inner fill bar growing outward to show exact timing until strike
        const fillW = zoneW * (time >= strikeStart ? 1 : charge);
        c.fillStyle =
          time >= strikeStart || charge > 0.75 ? 'rgba(255, 56, 42, 0.9)' : 'rgba(255, 76, 50, 0.68)';
        c.fillRect(bx - fillW / 2, padTop, fillW, padH);
        c.restore();

        // Crisp danger outline and hot top rim
        c.strokeStyle = charge > 0.7 ? '#ffe38a' : '#ff5a47';
        c.lineWidth = 4.5;
        c.beginPath();
        c.roundRect(zoneLeft, padTop, zoneW, padH, 8);
        c.stroke();

        // Corner brackets framing the hit zone
        c.strokeStyle = '#fff2c6';
        c.lineWidth = 5.5;
        c.lineCap = 'round';
        for (const side of [-1, 1]) {
          const ex = bx + side * (zoneW / 2 + 8);
          c.beginPath();
          c.moveTo(ex - side * 18, padTop - 12);
          c.lineTo(ex, padTop - 12);
          c.lineTo(ex, padTop + padH + 8);
          c.lineTo(ex - side * 18, padTop + padH + 8);
          c.stroke();
        }

        c.restore();
      }

      // Player block on the left, watching the boss
      block(155, ground, { size: 86 });

      // Impact dust puffs (identical with and without telegraphing)
      if (time >= impact && time < impact + 0.38) {
        const p = (time - impact) / 0.38;
        c.save();
        c.globalAlpha = (1 - p) * 0.9;
        c.fillStyle = '#dce2f0';
        for (const side of [-1, 1]) {
          const base = bx + side * (96 + p * 44);
          c.beginPath();
          c.arc(base, ground - 16 - p * 18, 22 * (1 - p * 0.4), 0, 7);
          c.arc(base - side * 22, ground - 10 - p * 8, 15 * (1 - p * 0.35), 0, 7);
          c.fill();
        }
        c.restore();
      }

      // Boss slammer silhouette path helper (feet/spikes sit flush at y = 0)
      const bossPath = () => {
        c.beginPath();
        c.moveTo(-92, -114);
        c.lineTo(-110, -160);
        c.lineTo(-52, -134);
        c.lineTo(52, -134);
        c.lineTo(110, -160);
        c.lineTo(92, -114);
        c.lineTo(92, -24);
        c.quadraticCurveTo(92, -12, 78, -12);
        c.lineTo(-78, -12);
        c.quadraticCurveTo(-92, -12, -92, -24);
        c.closePath();
      };

      // Draw boss slammer
      c.save();
      c.translate(bx, by);
      c.scale(1 / Math.sqrt(stretch), stretch);

      // Glowing warning rim around boss during telegraph
      if (inTelegraph) {
        c.save();
        c.globalAlpha = 0.38 + 0.57 * charge;
        bossPath();
        c.strokeStyle = '#ff4b36';
        c.lineWidth = 16;
        c.lineJoin = 'round';
        c.stroke();
        c.strokeStyle = charge > 0.7 ? '#ffe891' : '#ff7b54';
        c.lineWidth = 6;
        c.stroke();
        c.restore();
      }

      // Boss body
      bossPath();
      c.fillStyle = '#756894';
      c.fill();

      // Upper armor highlight
      c.fillStyle = '#8b7ead';
      c.beginPath();
      c.roundRect(-82, -126, 164, 46, 12);
      c.fill();

      // Heavy bottom crusher plate with spikes landing flush at y = 0
      c.fillStyle = '#4c4366';
      c.beginPath();
      c.roundRect(-92, -38, 184, 26, [0, 0, 14, 14]);
      c.fill();
      c.fillStyle = '#c8c3da';
      for (const sx of [-64, -32, 0, 32, 64]) {
        c.beginPath();
        c.moveTo(sx - 11, -12);
        c.lineTo(sx, 0);
        c.lineTo(sx + 11, -12);
        c.fill();
      }

      // Fierce eyes looking toward the player
      c.fillStyle = '#17130f';
      for (const [ex, tilt] of [
        [-42, 0.28],
        [14, -0.28],
      ] as const) {
        c.save();
        c.translate(ex, -68);
        c.rotate(tilt);
        c.beginPath();
        c.roundRect(-14, -9, 28, 18, 6);
        c.fill();
        c.restore();
      }

      // Forehead crest jewel (where the warning glint erupts)
      c.fillStyle = inTelegraph ? '#ffdf78' : '#4a4163';
      c.beginPath();
      c.moveTo(0, -122);
      c.lineTo(13, -105);
      c.lineTo(0, -88);
      c.lineTo(-13, -105);
      c.closePath();
      c.fill();

      c.restore();

      // Bright telegraph star glint and contracting timing ring
      if (on && time >= telegraphStart && time < strikeStart + 0.06) {
        const gx = bx;
        const gy = by - 105 * stretch;
        const flare = time >= strikeStart ? 1 : ease(charge);

        c.save();
        c.translate(gx, gy);

        // Contracting timing ring locking onto the glint
        const ringR = mix(76, 22, flare);
        c.strokeStyle = '#ffe585';
        c.globalAlpha = 0.35 + 0.65 * flare;
        c.lineWidth = 4.5;
        c.beginPath();
        c.arc(0, 0, ringR, 0, 7);
        c.stroke();

        // Warm outer glow halo
        const haloR = mix(24, 92, flare);
        const halo = c.createRadialGradient(0, 0, 4, 0, 0, haloR);
        halo.addColorStop(0, 'rgba(255, 248, 210, 0.95)');
        halo.addColorStop(0.35, 'rgba(255, 200, 72, 0.60)');
        halo.addColorStop(1, 'rgba(255, 72, 48, 0)');
        c.globalAlpha = 0.5 + 0.5 * flare;
        c.fillStyle = halo;
        c.beginPath();
        c.arc(0, 0, haloR, 0, 7);
        c.fill();

        // Crisp 4-point star glint (golden outer + pure white inner core)
        const star = (rx: number, ry: number, waist: number, color: string) => {
          c.fillStyle = color;
          c.beginPath();
          c.moveTo(0, -ry);
          c.quadraticCurveTo(waist, -waist, rx, 0);
          c.quadraticCurveTo(waist, waist, 0, ry);
          c.quadraticCurveTo(-waist, waist, -rx, 0);
          c.quadraticCurveTo(-waist, -waist, 0, -ry);
          c.closePath();
          c.fill();
        };

        c.globalAlpha = 0.45 + 0.55 * flare;
        const span = mix(28, 108, flare);
        star(span, span * 0.78, span * 0.14, '#ffd95e');
        c.rotate(Math.PI / 4);
        star(span * 0.42, span * 0.42, span * 0.09, '#fff2b2');
        c.rotate(-Math.PI / 4);
        star(span * 0.76, span * 0.58, span * 0.09, '#ffffff');

        c.restore();
      }
    },
  },
});
