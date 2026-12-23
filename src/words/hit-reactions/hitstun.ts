import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Hitstun',
  summary: 'Staggers helplessly, open to follow-ups',
  meaning:
    'After taking a hit, a character is locked in a brief helpless stagger and cannot block, dodge, or attack back. That short opening lets a fast second strike connect as a combo before they recover.',
  ask: 'Add hitstun on impact: lock the target out of blocking, dodging, or attacking for 150 to 300 ms so fast follow-ups link into combos, without freezing the attacker or sliding them far away.',
  right: [
    'A clear staggered state where the target cannot raise a guard before a fast follow-up lands',
    'Stun ends quickly enough that slow attacks can still be blocked',
  ],
  wrong: [
    'Target blocks or counters immediately between fast combo hits',
    'Only a visual flinch while still able to block (that is hit reaction)',
    'Shoving the target far out of combo range (that is knockback)',
  ],
  searches:
    'stun stagger combo link fighting blockstun locked helpless interrupt flinch frame advantage true combo hit confirm recovery unable to block stumble reel poise',
  confusedWith: ['hit-reaction', 'knockback', 'crumple', 'dizzy', 'electrocution'],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#234554',
    loop: 2.2,
    still: 1.0,
    frames: [0.2, 0.44, 0.72, 1.0, 1.78],
    draw({ c, block, floor, limb, ease, mix, clamp }, time, on) {
      const floorY = 436;
      const jab1 = 0.42;
      const strike2 = 0.96;
      const stunEnd = 1.54;
      const recoverEnd = 1.85;

      floor(floorY);

      const [defW, defH] = [124, 142];
      const defBaseX = 508;

      // Helper to draw a 4-point dizzy star
      const drawStar = (x: number, y: number, r: number, rot: number, alpha: number) => {
        c.save();
        c.globalAlpha = alpha;
        c.translate(x, y);
        c.rotate(rot);
        c.fillStyle = '#ffe866';
        c.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const rad = i % 2 === 0 ? r : r * 0.38;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.closePath();
        c.fill();
        c.restore();
      };

      // Helper to draw the coral defender block
      const drawDefender = (
        x: number,
        y: number,
        lean: number,
        stretch: number,
        dizzy: boolean,
        alpha = 1,
        showEyes = alpha === 1,
      ) => {
        const w = defW / Math.sqrt(stretch);
        const h = defH * stretch;
        c.save();
        c.globalAlpha = alpha;
        c.translate(x, y);
        c.transform(1, 0, -lean, 1, 0, 0);
        c.fillStyle = '#f05c4e';
        c.beginPath();
        c.roundRect(-w / 2, -h, w, h, 18);
        c.fill();
        if (showEyes) {
          c.fillStyle = '#17130f';
          c.strokeStyle = '#17130f';
          c.lineWidth = 5;
          c.lineCap = 'round';
          for (const side of [-0.3, -0.06]) {
            const ex = w * side;
            const ey = -h * 0.63;
            if (dizzy) {
              const s = 8;
              c.beginPath();
              c.moveTo(ex - s, ey - s);
              c.lineTo(ex + s, ey + s);
              c.moveTo(ex + s, ey - s);
              c.lineTo(ex - s, ey + s);
              c.stroke();
            } else {
              c.beginPath();
              c.ellipse(ex, ey, 7.5, 12, 0, 0, Math.PI * 2);
              c.fill();
            }
          }
        }
        c.restore();
      };

      // Defender hitstun state
      const inHitstun = on && time >= jab1 && time < stunEnd;
      const stunRecover = on && time >= stunEnd ? ease((time - stunEnd) / (recoverEnd - stunEnd)) : 0;

      // Remaining stun fraction (drains after Jab 1, refills on Strike 2, then drains to 0)
      let stunGauge = 0;
      if (on && time >= jab1 && time < stunEnd) {
        if (time < strike2) {
          stunGauge = mix(1, 0.36, clamp((time - jab1) / (strike2 - jab1)));
        } else {
          stunGauge = mix(0.96, 0, clamp((time - strike2) / (stunEnd - strike2)));
        }
      }

      // Defender pose (stays grounded — does NOT slide away like knockback)
      let defX = defBaseX;
      let defLean = 0;
      let defStretch = 1;

      if (on) {
        if (time >= jab1 && time < strike2) {
          const p1 = clamp((time - jab1) / 0.14);
          const snap1 = 1 - (1 - p1) ** 3;
          const vib = Math.sin((time - jab1) * 95) * 4.5 * (1 - clamp((time - jab1) / 0.55) * 0.35);
          defX = defBaseX + 6 * snap1 + vib;
          defLean = -0.24 * snap1;
          defStretch = 1 - 0.06 * Math.sin(p1 * Math.PI);
        } else if (time >= strike2 && time < stunEnd) {
          const p2 = clamp((time - strike2) / 0.12);
          const snap2 = 1 - (1 - p2) ** 3;
          const tail = clamp((time - strike2) / (stunEnd - strike2));
          const vib = Math.sin((time - strike2) * 105) * 5.5 * (1 - tail * 0.6);
          defX = defBaseX + 6 + 12 * snap2 * (1 - tail * 0.35) + vib;
          defLean = -0.24 - 0.14 * snap2 * (1 - tail * 0.45);
          defStretch = 1 - 0.1 * Math.sin(p2 * Math.PI);
        } else if (time >= stunEnd && time < recoverEnd) {
          defX = mix(defBaseX + 12, defBaseX, stunRecover);
          defLean = mix(-0.18, 0, stunRecover);
        }
      } else {
        // Without hitstun: tiny flinch on Jab 1, then immediately upright & braced behind shield
        if (time >= jab1 && time < jab1 + 0.14) {
          const flinch = Math.sin(((time - jab1) / 0.14) * Math.PI);
          defX = defBaseX + 4 * flinch;
          defLean = -0.05 * flinch;
        } else if (time >= strike2 && time < strike2 + 0.14) {
          const brace = Math.sin(((time - strike2) / 0.14) * Math.PI);
          defX = defBaseX + 4 * brace;
          defLean = 0.05 * brace;
        }
      }

      // Faint upright stance ghost when in hitstun so the stagger reads clearly when paused
      if (inHitstun) {
        drawDefender(defBaseX, floorY, 0, 1, false, 0.22, false);
      }

      drawDefender(defX, floorY, defLean, defStretch, inHitstun);

      // WITH hitstun: dizzy orbiting stars + draining overhead stun bar
      if (inHitstun) {
        const stunFade = clamp((stunEnd - time) / 0.14);
        const topX = defX + defLean * -defH * 0.45 + 14;
        const topY = floorY - defH - 38;

        c.save();
        c.strokeStyle = `rgba(255, 232, 102, ${0.46 * stunFade})`;
        c.lineWidth = 3.5;
        c.beginPath();
        c.ellipse(topX, topY, 54, 15, -0.08, 0, Math.PI * 2);
        c.stroke();
        c.restore();

        for (let i = 0; i < 3; i++) {
          const angle = time * 6.5 + (i * Math.PI * 2) / 3;
          const sx = topX + Math.cos(angle) * 54;
          const sy = topY + Math.sin(angle) * 15;
          const size = 14 + Math.sin(angle) * 3;
          drawStar(sx, sy, size, angle * 0.7, 0.98 * stunFade);
        }

        // Draining overhead stun bar
        const barW = 126;
        const barH = 16;
        const barX = topX - barW / 2;
        const barY = topY - 46;
        c.save();
        c.globalAlpha = 0.96 * stunFade;
        c.fillStyle = 'rgba(15, 24, 32, 0.76)';
        c.beginPath();
        c.roundRect(barX - 5, barY - 5, barW + 10, barH + 10, 10);
        c.fill();

        c.fillStyle = '#ffe052';
        c.beginPath();
        c.roundRect(barX, barY, Math.max(10, barW * stunGauge), barH, 7);
        c.fill();
        c.restore();
      }

      // Attacker (100% IDENTICAL in without and with!)
      // Performs a crisp 1-2 combo: Jab 1 at t=0.42, quick coil, Follow-up Strike 2 at t=0.96
      const restX = 192;
      let attX = restX;
      let attLean = 0;
      let attStretch = 1;
      let punchExt = 0;

      if (time < jab1) {
        const wind = ease((time - 0.18) / 0.14);
        const lunge = clamp((time - 0.32) / (jab1 - 0.32)) ** 2;
        attX = restX - 18 * wind + 86 * lunge;
        attLean = -0.1 * wind + 0.25 * lunge;
        punchExt = lunge * 0.95;
      } else if (time < 0.68) {
        const ret = ease((time - jab1) / 0.26);
        attX = mix(restX + 68, restX + 16, ret);
        attLean = mix(0.18, -0.12, ret);
        punchExt = mix(0.95, 0, ret);
        if (time < jab1 + 0.1) {
          attStretch = 1 - 0.08 * Math.sin(((time - jab1) / 0.1) * Math.PI);
        }
      } else if (time < strike2) {
        const coil = ease((time - 0.68) / 0.16);
        const lunge2 = clamp((time - 0.84) / (strike2 - 0.84)) ** 2.1;
        attX = restX + 16 - 20 * coil + 96 * lunge2;
        attLean = -0.12 - 0.06 * coil + 0.32 * lunge2;
        punchExt = lunge2 * 1.04;
      } else if (time < 1.38) {
        const hold = clamp((time - strike2) / 0.16);
        const settle = ease((time - (strike2 + 0.16)) / 0.26);
        attX = mix(restX + 92, restX + 66, settle);
        attLean = mix(0.22, 0.08, settle);
        punchExt = mix(1.04, 0.2, settle);
        if (hold < 1) {
          attStretch = 1 - 0.1 * Math.sin(hold * Math.PI);
        }
      } else {
        const back = ease((time - 1.38) / 0.45);
        attX = mix(restX + 66, restX, back);
        attLean = mix(0.08, 0, back);
        punchExt = mix(0.2, 0, back);
      }

      block(attX, floorY, { size: 122, lean: attLean, stretch: attStretch });

      // Punching arm & glove (100% identical in without and with)
      if (punchExt > 0.04) {
        const shoulderX = attX + 38 + attLean * 40;
        const shoulderY = floorY - 76;
        const fistX = shoulderX + 24 + punchExt * 78;
        const fistY = shoulderY - punchExt * 4;
        limb(
          [
            [shoulderX, shoulderY],
            [fistX, fistY],
          ],
          24,
          '#e3a81e',
        );
        c.save();
        c.fillStyle = '#ffe580';
        c.beginPath();
        c.arc(fistX + 4, fistY, 22, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }

      // WITHOUT hitstun: bright cyan shield snaps up immediately after Jab 1 and cleanly intercepts Strike 2
      if (!on && time >= jab1 + 0.1 && time < 1.72) {
        const raise = ease((time - (jab1 + 0.1)) / 0.14);
        const drop = 1 - ease((time - 1.52) / 0.2);
        const shieldAlpha = raise * drop;
        const shieldFlash = time >= strike2 && time < strike2 + 0.22 ? 1 - clamp((time - strike2) / 0.22) : 0;
        const shieldCenterX = defBaseX + 18;
        const shieldR = 104;
        const shieldCy = floorY - defH * 0.54;
        const shieldFrontX = shieldCenterX - shieldR;

        c.save();
        c.globalAlpha = shieldAlpha;

        // Soft outer glow behind shield arc
        c.strokeStyle = shieldFlash > 0 ? 'rgba(210, 252, 255, 0.72)' : 'rgba(78, 242, 255, 0.36)';
        c.lineWidth = 28 + shieldFlash * 14;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(shieldCenterX, shieldCy, shieldR, Math.PI * 0.7, Math.PI * 1.3);
        c.stroke();

        // Translucent shield body fill
        c.fillStyle = shieldFlash > 0 ? 'rgba(170, 250, 255, 0.42)' : 'rgba(78, 242, 255, 0.24)';
        c.beginPath();
        c.arc(shieldCenterX, shieldCy, shieldR, Math.PI * 0.7, Math.PI * 1.3);
        c.quadraticCurveTo(
          shieldFrontX + 26,
          shieldCy,
          shieldCenterX + Math.cos(Math.PI * 0.7) * shieldR,
          shieldCy + Math.sin(Math.PI * 0.7) * shieldR,
        );
        c.closePath();
        c.fill();

        // Crisp bright shield rim
        c.strokeStyle = shieldFlash > 0 ? '#ffffff' : '#5ef4ff';
        c.lineWidth = 9.5 + shieldFlash * 3.5;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(shieldCenterX, shieldCy, shieldR, Math.PI * 0.7, Math.PI * 1.3);
        c.stroke();

        // Block-impact ripple rings & deflect sparks when Strike 2 hits the shield
        if (shieldFlash > 0) {
          const hitPtX = shieldFrontX;
          const hitPtY = shieldCy;
          const grow = 1 - shieldFlash;
          c.strokeStyle = `rgba(255, 255, 255, ${shieldFlash * 0.96})`;
          c.lineWidth = 5.5 * shieldFlash;
          c.beginPath();
          c.arc(hitPtX, hitPtY, 16 + grow * 44, 0, Math.PI * 2);
          c.stroke();

          c.strokeStyle = `rgba(110, 248, 255, ${shieldFlash})`;
          c.lineWidth = 6;
          for (const angle of [-2.45, -1.9, 1.9, 2.45]) {
            const r1 = 14 + grow * 16;
            const r2 = 46 + grow * 36;
            c.beginPath();
            c.moveTo(hitPtX + Math.cos(angle) * r1, hitPtY + Math.sin(angle) * r1);
            c.lineTo(hitPtX + Math.cos(angle) * r2, hitPtY + Math.sin(angle) * r2);
            c.stroke();
          }
        }
        c.restore();
      }

      // Jab 1 impact spark (100% identical in without and with)
      if (time >= jab1 && time < jab1 + 0.16) {
        const life = clamp((time - jab1) / 0.16);
        const fade = 1 - life;
        const cx = defBaseX - defW / 2 - 2;
        const cy = floorY - defH * 0.56;
        c.save();
        c.strokeStyle = `rgba(255, 246, 208, ${fade})`;
        c.lineWidth = 6.5;
        c.lineCap = 'round';
        for (const angle of [-1.2, -0.45, 0.45, 1.2]) {
          const r1 = 12 + life * 16;
          const r2 = 38 + life * 24;
          c.beginPath();
          c.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
          c.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
          c.stroke();
        }
        c.restore();
      }

      // Strike 2 clean-hit burst (ONLY in with, because without blocks it on the shield!)
      if (on && time >= strike2 && time < strike2 + 0.24) {
        const life = clamp((time - strike2) / 0.24);
        const fade = 1 - life;
        const cx = defX - defW * 0.32;
        const cy = floorY - defH * 0.56;

        c.save();
        c.strokeStyle = `rgba(255, 224, 92, ${0.92 * fade})`;
        c.lineWidth = 7 * (1 - life * 0.4);
        c.beginPath();
        c.arc(cx, cy, 20 + life * 50, 0, Math.PI * 2);
        c.stroke();

        c.strokeStyle = `rgba(255, 255, 255, ${0.98 * fade})`;
        c.lineWidth = 8 * (1 - life * 0.35);
        c.lineCap = 'round';
        for (const angle of [-2.4, -1.65, -0.8, 0.0, 0.8, 1.65, 2.4]) {
          const r1 = 16 + life * 18;
          const r2 = 52 + life * 44;
          c.beginPath();
          c.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
          c.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
          c.stroke();
        }

        if (life < 0.55) {
          c.fillStyle = `rgba(255, 255, 255, ${1 - life / 0.55})`;
          c.beginPath();
          c.arc(cx, cy, 24 * (1 - life * 0.7), 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      }
    },
  },
});
