import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Parry flash',
  summary: 'Blazing starburst where blades clash',
  meaning:
    'A sharp white-gold star flare, thin ring, and shower of sparks erupt right where two blades or shields meet on a timed block. It instantly confirms a successful parry without turning either fighter solid white.',
  ask: 'Add a parry flash at the blade contact point: burst a crisp white-gold 4-point star flare, thin expanding ring, and sparks fading in 150 to 200 ms, without flashing the whole body white.',
  right: [
    'A sharp white-gold star flare erupts right where the blades meet',
    'Thin deflection ring and metallic sparks burst out and fade fast',
  ],
  wrong: [
    'Blades touching quietly with no visual flash',
    'Turning the defender solid white instead (that is hit flash)',
    'Only a plain expanding ring with no star glint (that is shockwave)',
  ],
  searches:
    'parry deflect sekiro block perfect guard clash spark glint star flare counter clang sword blade shield timing metal',
  confusedWith: ['hit-flash', 'shockwave', 'parry', 'hit-spark'],
  order: 43,
  picture: {
    kind: 'motion',
    background: '#25262b',
    loop: 1.6,
    still: 0.66,
    frames: [0.34, 0.54, 0.66, 0.77, 1.12],
    draw({ c, block, floor, ease, mix, clamp }, time, on) {
      const ground = 430;
      const clashX = 380;
      const clashY = 270;
      const [windEnd, clash, lockEnd, recoverEnd] = [0.36, 0.62, 0.75, 1.16];

      floor(ground);

      // Defender (left) and attacker (right) poses — 100% identical with and without
      const swingT = clamp((time - windEnd) / (clash - windEnd));
      const recoverT = clamp((time - lockEnd) / (recoverEnd - lockEnd));
      const windT = clamp(time / windEnd);

      const defLean =
        time < windEnd
          ? 0
          : time < clash
            ? mix(0, 0.08, ease(swingT))
            : time < lockEnd
              ? 0.08
              : mix(0.08, 0, ease(recoverT));

      const atkLean =
        time < windEnd
          ? mix(0, 0.1, ease(windT))
          : time < clash
            ? mix(0.1, -0.1, ease(swingT))
            : time < lockEnd
              ? -0.1
              : mix(-0.1, 0, ease(recoverT));

      const defX =
        238 +
        (time >= clash && time < recoverEnd ? -6 * Math.sin(clamp((time - clash) / 0.35) * Math.PI) : 0);
      const atkX =
        522 + (time >= clash && time < recoverEnd ? 12 * Math.sin(clamp((time - clash) / 0.4) * Math.PI) : 0);

      // Sword pivot points and angles so both blades cross dead-center at (380, 270) at clash
      const defHandX = defX + 44;
      const defHandY = ground - 52;
      const atkHandX = atkX - 44;
      const atkHandY = ground - 52;

      const defClashAngle = Math.atan2(clashY - defHandY, clashX - defHandX);
      const atkClashAngle = Math.atan2(clashY - atkHandY, clashX - atkHandX);

      const defAngle =
        time < windEnd
          ? -0.18
          : time < clash
            ? mix(-0.18, defClashAngle, ease(swingT))
            : time < lockEnd
              ? defClashAngle
              : mix(defClashAngle, -0.18, ease(recoverT));

      const atkAngle =
        time < windEnd
          ? mix(-1.25, -0.92, ease(windT))
          : time < clash
            ? mix(-0.92, atkClashAngle, swingT * swingT)
            : time < lockEnd
              ? atkClashAngle
              : mix(atkClashAngle, -1.25, ease(recoverT));

      // Helper to draw a crisp stylized sword
      const drawSword = (
        hx: number,
        hy: number,
        angle: number,
        bladeColor: string,
        edgeColor: string,
        guardColor: string,
      ) => {
        c.save();
        c.translate(hx, hy);
        c.rotate(angle);
        // Handle
        c.fillStyle = '#3b2418';
        c.beginPath();
        c.roundRect(-24, -6, 26, 12, 4);
        c.fill();
        // Blade body
        c.fillStyle = bladeColor;
        c.beginPath();
        c.moveTo(4, -9);
        c.lineTo(154, -6);
        c.lineTo(174, 0);
        c.lineTo(154, 6);
        c.lineTo(4, 9);
        c.closePath();
        c.fill();
        // Bright cutting-edge bevel
        c.fillStyle = edgeColor;
        c.beginPath();
        c.moveTo(8, -8);
        c.lineTo(154, -5);
        c.lineTo(170, 0);
        c.lineTo(8, -1);
        c.closePath();
        c.fill();
        // Crossguard
        c.fillStyle = guardColor;
        c.beginPath();
        c.roundRect(-2, -22, 11, 44, 4);
        c.fill();
        c.restore();
      };

      // Faint swing arc on the attacker's chop (identical with and without)
      if (time > windEnd + 0.04 && time < clash + 0.05) {
        c.save();
        c.strokeStyle = 'rgba(235, 110, 100, 0.28)';
        c.lineWidth = 14;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(atkHandX, atkHandY, 148, atkAngle, Math.min(-1.05, atkAngle + 0.65));
        c.stroke();
        c.restore();
      }

      // Draw yellow defender (left)
      block(defX, ground, { size: 96, lean: defLean });

      // Draw crimson attacker (right, facing left)
      c.save();
      c.translate(atkX, ground);
      c.rotate(atkLean);
      const [w, h] = [56, 110];
      c.fillStyle = '#d94848';
      c.beginPath();
      c.moveTo(-w, 0);
      c.lineTo(-w, -h * 0.62);
      c.quadraticCurveTo(-w, -h, -w * 0.45, -h);
      c.lineTo(-w * 0.58, -h * 1.24);
      c.lineTo(-w * 0.12, -h);
      c.lineTo(w * 0.12, -h);
      c.lineTo(w * 0.58, -h * 1.24);
      c.lineTo(w * 0.45, -h);
      c.quadraticCurveTo(w, -h, w, -h * 0.62);
      c.lineTo(w, 0);
      c.closePath();
      c.fill();
      // Eyes looking left toward defender
      c.fillStyle = '#17130f';
      for (const side of [-0.46, -0.02]) {
        c.beginPath();
        c.ellipse(w * side, -h * 0.62, 6.5, 9.5, 0, 0, 7);
        c.fill();
      }
      c.restore();

      // Draw both swords
      drawSword(atkHandX, atkHandY, atkAngle, '#c8cfd9', '#f0f4fa', '#5c2828');
      drawSword(defHandX, defHandY, defAngle, '#d5dee8', '#ffffff', '#c78a22');

      // PARRY FLASH (only when on === true, erupting at exact blade contact)
      const age = time - clash;
      if (on && age >= 0 && age < 0.34) {
        const starLife = clamp(1 - age / 0.2);
        const ringLife = clamp(1 - age / 0.3);
        const sparkLife = clamp(1 - age / 0.32);

        c.save();
        c.translate(clashX, clashY);

        // 1. Warm golden-amber core halo
        if (starLife > 0) {
          const haloR = mix(42, 165, Math.pow(starLife, 0.55));
          const halo = c.createRadialGradient(0, 0, 4, 0, 0, haloR);
          halo.addColorStop(0, `rgba(255, 255, 240, ${0.98 * starLife})`);
          halo.addColorStop(0.28, `rgba(255, 214, 76, ${0.85 * starLife})`);
          halo.addColorStop(0.62, `rgba(255, 138, 28, ${0.38 * starLife})`);
          halo.addColorStop(1, 'rgba(255, 110, 20, 0)');
          c.fillStyle = halo;
          c.beginPath();
          c.arc(0, 0, haloR, 0, 7);
          c.fill();
        }

        // 2. Crisp thin expanding deflection ring (with faint outer trace)
        if (ringLife > 0) {
          const ringR = 54 + 112 * (1 - Math.exp(-11 * age));
          c.strokeStyle = `rgba(255, 236, 146, ${Math.min(1, ringLife * 1.15)})`;
          c.lineWidth = Math.max(2, 7 * ringLife);
          c.beginPath();
          c.arc(0, 0, ringR, 0, 7);
          c.stroke();

          // Secondary crisp white inner ring near the peak
          if (age < 0.24) {
            const innerR = 32 + 84 * (1 - Math.exp(-12 * age));
            c.strokeStyle = `rgba(255, 255, 255, ${0.8 * (1 - age / 0.24)})`;
            c.lineWidth = Math.max(1.5, 3.5 * (1 - age / 0.24));
            c.beginPath();
            c.arc(0, 0, innerR, 0, 7);
            c.stroke();
          }
        }

        // 3. Directional metallic sparks spraying outward
        if (sparkLife > 0) {
          const sparks: [number, number, number][] = [
            [-2.75, 225, 1.0],
            [-2.25, 185, 0.85],
            [-1.72, 245, 1.05],
            [-1.25, 195, 0.9],
            [-0.82, 235, 1.0],
            [-0.38, 180, 0.8],
            [0.22, 215, 0.95],
            [0.68, 185, 0.85],
            [1.18, 230, 0.95],
            [1.65, 175, 0.8],
            [2.12, 240, 1.0],
            [2.58, 195, 0.85],
            [2.95, 210, 0.9],
            [-0.08, 250, 1.0],
          ];
          const burst = 1 - Math.exp(-13 * age);
          c.lineCap = 'round';
          for (const [ang, dist, scale] of sparks) {
            const head = 64 + dist * burst;
            const len = (32 + 28 * sparkLife) * scale;
            const tail = Math.max(28, head - len);
            const cos = Math.cos(ang);
            const sin = Math.sin(ang);
            c.strokeStyle =
              sparkLife > 0.55
                ? `rgba(255, 252, 218, ${Math.min(1, sparkLife * 1.1)})`
                : `rgba(255, 196, 68, ${Math.min(1, sparkLife * 1.25)})`;
            c.lineWidth = Math.max(2, 4.8 * scale * sparkLife);
            c.beginPath();
            c.moveTo(cos * tail, sin * tail);
            c.lineTo(cos * head, sin * head);
            c.stroke();
          }
        }

        // 4. Razor-sharp 4-point white-gold diamond star flare
        if (starLife > 0) {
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

          const flareScale = Math.pow(starLife, 0.65);
          // Wide golden outer 4-point star
          c.globalAlpha = 0.96 * starLife;
          star(255 * flareScale, 205 * flareScale, 20 * flareScale, '#ffd046');

          // Secondary 45-degree diagonal burst spikes
          c.rotate(Math.PI / 4);
          star(118 * flareScale, 118 * flareScale, 12 * flareScale, '#ffe994');
          c.rotate(-Math.PI / 4);

          // Razor-sharp pure white inner 4-point star
          c.globalAlpha = Math.min(1, starLife * 1.15);
          star(215 * flareScale, 168 * flareScale, 12 * flareScale, '#ffffff');

          // Blazing white-hot core disc
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.arc(0, 0, 24 * flareScale, 0, 7);
          c.fill();
        }

        c.restore();
      }
    },
  },
});
