import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Corner correction',
  summary: 'Nudges past a grazed ceiling corner',
  meaning:
    'When the outer edge of a jumping character grazes an overhead corner, the game gently nudges them sideways around it so the jump keeps going instead of bonking and falling straight down.',
  ask: 'Add corner correction to jumps: when only the outer 15 to 25 percent of the head clips a ceiling edge, nudge the character sideways around it instead of killing upward speed.',
  right: [
    'A slight head graze slips cleanly around the corner',
    'Upward jump speed continues without stalling',
  ],
  wrong: [
    'Snagging a ceiling corner by a few pixels and dropping dead',
    'Sliding past a solid ceiling hit dead center',
  ],
  searches:
    'platformer jump ceiling corner bonk ledge edge clip head nudge slip forgiveness celeste hollow knight mario snag overhead',
  confusedWith: ['input-buffering', 'animation-canceling', 'ledge-grab', 'ledge-forgiveness'],
  order: 55,
  picture: {
    kind: 'motion',
    background: '#2e5a88',
    loop: 2.5,
    still: 0.82,
    frames: [0.12, 0.42, 0.55, 0.82, 1.12],
    draw({ c, block, arrow, ease, mix, clamp }, time, on) {
      const ground = 456;
      const ceilingRight = 360;
      const ceilingBottom = 232;
      const size = 88;
      const half = size / 2;
      const overlap = 20;
      const x0 = ceilingRight + half - overlap;
      const x1 = ceilingRight + half + 10;

      // Solid floor and overhead ceiling block with open gap on the right
      c.fillStyle = '#152940';
      c.fillRect(-900, ground, 3000, 900);
      c.fillRect(-900, -900, 900 + ceilingRight, 900 + ceilingBottom);

      // Subtle bevel edge so the ceiling corner reads sharply
      c.strokeStyle = '#ffffff30';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-900, ceilingBottom - 2);
      c.lineTo(ceilingRight - 2, ceilingBottom - 2);
      c.lineTo(ceilingRight - 2, -900);
      c.stroke();

      // Jump physics: same launch in both versions
      const tJump = 0.3;
      const v0 = 760;
      const g = 900;
      const yHit = ceilingBottom + size;
      const dtHit = (v0 - Math.sqrt(v0 * v0 - 2 * g * (ground - yHit))) / g;
      const tHit = tJump + dtHit;
      const nudgeDur = 0.065;
      const tLandWith = tJump + (2 * v0) / g;

      const at = (t: number): [number, number] => {
        if (t < tJump) return [x0, ground];
        const dt = t - tJump;
        if (!on) {
          if (t < tHit) return [x0, ground - v0 * dt + 0.5 * g * dt * dt];
          const df = t - tHit;
          return [x0, Math.min(ground, yHit + 40 * df + 0.5 * g * df * df)];
        }
        const x =
          t < tHit
            ? x0
            : t < tLandWith + 0.1
              ? mix(x0, x1, ease((t - tHit) / nudgeDur))
              : mix(x1, x0, ease((t - (tLandWith + 0.1)) / 0.25));
        const y = t < tLandWith ? ground - v0 * dt + 0.5 * g * dt * dt : ground;
        return [x, y];
      };

      // Corner forgiveness zone highlight when enabled
      if (on) {
        c.fillStyle = '#7dff9a66';
        c.fillRect(ceilingRight - overlap - 2, ceilingBottom - 24, overlap + 2, 24);
      }

      // Dotted trajectory guide
      c.strokeStyle = '#ffffff80';
      c.lineWidth = 5;
      c.setLineDash([4, 14]);
      c.lineCap = 'round';
      c.beginPath();
      const traceEnd = on ? tJump + v0 / g : tHit;
      for (let t = tJump; t <= traceEnd; t += 0.015) {
        const [tx, ty] = at(t);
        if (t === tJump) c.moveTo(tx, ty - half);
        else c.lineTo(tx, ty - half);
      }
      c.stroke();
      c.setLineDash([]);

      // When enabled, show ghost at the grazed corner and a crisp curved nudge arrow
      if (on) {
        if (time >= tHit) {
          block(x0, yHit, { size, alpha: 0.3 });
        }
        arrow(
          [
            [x0 - 22, yHit - half],
            [x1 + 44, yHit - half],
          ],
          9,
        );
      }

      // Without it, a ghost and a red mark stay behind where the head snagged, with the fall below
      if (!on && time >= tHit) {
        const fade = 1 - ease((time - 1.9) / 0.4);
        block(x0, yHit, { size, alpha: 0.3 * fade });
        c.save();
        c.globalAlpha = fade;
        c.strokeStyle = '#ff5a4a';
        c.lineWidth = 11;
        c.lineCap = 'round';
        for (const side of [-1, 1]) {
          c.beginPath();
          c.moveTo(ceilingRight - 12 - 17 * side, ceilingBottom - 17);
          c.lineTo(ceilingRight - 12 + 17 * side, ceilingBottom + 17);
          c.stroke();
        }
        c.restore();
      }

      // Draw the character block
      const [x, y] = at(time);
      const bonkSquash = !on ? Math.exp(-(((time - tHit) / 0.055) ** 2)) * 0.2 : 0;
      const launchStretch = Math.exp(-(((time - tJump) / 0.05) ** 2)) * 0.12;
      block(x, y, { size, stretch: 1 + launchStretch - bonkSquash });

      // Bonk impact spark at the ceiling corner when corner correction is off
      if (!on && time >= tHit && time < tHit + 0.22) {
        const p = clamp((time - tHit) / 0.22);
        const fade = 1 - p;
        c.save();
        c.strokeStyle = `rgba(255, 90, 74, ${fade})`;
        c.lineWidth = 6 * fade + 1.5;
        c.lineCap = 'round';
        const cx = ceilingRight - 4;
        const cy = ceilingBottom + 2;
        for (const angle of [-0.5, 0.1, 0.75, 1.4, 2.1, 2.75]) {
          const r0 = 10 + p * 14;
          const r1 = 28 + p * 34;
          c.beginPath();
          c.moveTo(cx + Math.cos(angle) * r0, cy + Math.sin(angle) * r0);
          c.lineTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
          c.stroke();
        }
        c.fillStyle = `rgba(255, 220, 180, ${fade * 0.9})`;
        c.beginPath();
        c.arc(cx, cy, 12 * (1 - p * 0.5), 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    },
  },
});
