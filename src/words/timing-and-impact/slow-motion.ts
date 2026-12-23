import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Slow motion',
  summary: 'Motion slows to a smooth crawl',
  meaning:
    'The whole simulation briefly runs at a fraction of normal speed during a dodge, parry or finishing blow, then eases back to full speed. Everything keeps moving smoothly, letting the player savor a split-second moment.',
  ask: 'Add slow motion: scale time to 15 to 25 percent speed for about half a second on a close dodge or finisher, then ease back smoothly instead of freezing or snapping.',
  right: [
    'Motion keeps advancing smoothly at a crawl',
    'Speed drops into the moment and ramps smoothly back out',
    'World, projectiles and character all slow down together',
  ],
  wrong: [
    'Motion stops completely at zero speed (that is hit stop)',
    'Choppy low-framerate steps instead of smooth movement (that is on twos)',
    'Only one object slows while the rest runs at full speed',
  ],
  searches:
    'bullet time slomo slo-mo slowmo time dilation matrix max payne dramatic dodge parry finisher speed ramp timescale time scale crawl dramatic moment final hit kill cam',
  confusedWith: ['hit-stop', 'on-twos', 'easing'],
  order: 22,
  picture: {
    kind: 'motion',
    background: '#1d5a47',
    loop: 2.35,
    still: 0.75,
    frames: [0.25, 0.5, 0.75, 1, 1.25],
    draw({ c, block, floor, ease, mix, clamp }, time, on) {
      const floorY = 420;
      const blockSize = 96;
      const spearY = 278;
      const spearLen = 166;

      const tStart = 0.08;
      const baseSpeed = 1.2;
      const slowIn = 0.36;
      const ramp = 0.09;
      const slowOut = 1.01;
      const minScale = 0.2;

      const rampIntegral = (x: number, dur: number, from: number, to: number) => {
        const u = clamp(x / dur);
        return dur * (from * u + (to - from) * (u / 2 - Math.sin(Math.PI * u) / (2 * Math.PI)));
      };

      const speedScale = (t: number, dilated: boolean) => {
        if (!dilated || t <= slowIn || t >= slowOut + ramp) return 1;
        if (t < slowIn + ramp) {
          const u = (t - slowIn) / ramp;
          return 1 + (minScale - 1) * (0.5 - 0.5 * Math.cos(Math.PI * u));
        }
        if (t <= slowOut) return minScale;
        const u = (t - slowOut) / ramp;
        return minScale + (1 - minScale) * (0.5 - 0.5 * Math.cos(Math.PI * u));
      };

      const simElapsed = (t: number, dilated: boolean) => {
        if (t <= tStart) return 0;
        if (!dilated) return t - tStart;
        let acc = Math.max(0, Math.min(t, slowIn) - tStart);
        if (t <= slowIn) return acc;
        acc += rampIntegral(t - slowIn, ramp, 1, minScale);
        if (t <= slowIn + ramp) return acc;
        acc += Math.max(0, Math.min(t, slowOut) - (slowIn + ramp)) * minScale;
        if (t <= slowOut) return acc;
        acc += rampIntegral(t - slowOut, ramp, minScale, 1);
        if (t <= slowOut + ramp) return acc;
        acc += t - (slowOut + ramp);
        return acc;
      };

      const simProgress = (t: number, dilated: boolean) => clamp(simElapsed(t, dilated) * baseSpeed);

      const blockAt = (s: number) => ({
        x: mix(104, 656, s),
        y: floorY - 4 * s * (1 - s) * 184,
        lean: s > 0 && s < 1 ? (s - 0.5) * -0.42 : 0,
      });

      const spearTipAt = (s: number) => mix(760, -175, s);

      const drawSpear = (tipX: number, y: number, alpha = 1) => {
        if (tipX > 810 || tipX + spearLen < -50) return;
        c.save();
        c.globalAlpha = alpha;
        c.translate(tipX, y);

        // Swept tail fins
        c.fillStyle = '#e03b2a';
        c.beginPath();
        c.moveTo(spearLen - 40, -6);
        c.lineTo(spearLen + 6, -22);
        c.lineTo(spearLen - 12, -6);
        c.lineTo(spearLen - 12, 6);
        c.lineTo(spearLen + 6, 22);
        c.lineTo(spearLen - 40, 6);
        c.closePath();
        c.fill();

        // Bold glowing shaft
        c.fillStyle = '#ff5a43';
        c.beginPath();
        c.roundRect(30, -9, spearLen - 42, 18, 8);
        c.fill();

        // Bright center highlight along shaft
        c.fillStyle = '#ffb59c';
        c.beginPath();
        c.roundRect(38, -3, spearLen - 58, 6, 3);
        c.fill();

        // Crisp pointed arrowhead
        c.fillStyle = '#fff4bd';
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(46, -20);
        c.lineTo(36, 0);
        c.lineTo(46, 20);
        c.closePath();
        c.fill();

        c.restore();
      };

      floor(floorY);

      const reset = ease((time - 1.85) / 0.37);
      const guideFade = 1 - ease((time - 1.72) / 0.16);
      const s = simProgress(time, on);
      const actionEnd = on ? 1.44 : 0.92;

      // Equal-time breadcrumb dots along both paths: wide when fast, tightly bunched in slow motion
      if (guideFade > 0.01) {
        const dt = 0.082;
        for (let ts = tStart + 0.03; ts <= actionEnd; ts += dt) {
          const su = simProgress(ts, on);
          if (su <= 0.01 || su >= 0.995) continue;
          const passed = ts <= time + 0.005;
          const dotAlpha = (passed ? 0.92 : 0.4) * guideFade;

          const b = blockAt(su);
          c.save();
          c.fillStyle = `rgba(255,248,210,${dotAlpha})`;
          c.beginPath();
          c.arc(b.x, b.y - blockSize * 0.5, passed ? 6.2 : 4.8, 0, Math.PI * 2);
          c.fill();

          const sx = spearTipAt(su) + 64;
          if (sx > 14 && sx < 746) {
            c.fillStyle = `rgba(255,196,176,${dotAlpha})`;
            c.beginPath();
            c.arc(sx, spearY, passed ? 5.6 : 4.4, 0, Math.PI * 2);
            c.fill();
          }
          c.restore();
        }
      }

      // Faint closely-stacked trailing echoes while slowed down (proves smooth forward creep when paused)
      const slowness = on ? clamp((1 - speedScale(time, true)) / (1 - minScale)) : 0;
      if (slowness > 0.02 && s < 0.99 && guideFade > 0.01) {
        const echoes: [number, number][] = [
          [0.072, 0.13],
          [0.048, 0.22],
          [0.024, 0.34],
        ];
        for (const [stepBack, alpha] of echoes) {
          const gs = s - stepBack;
          if (gs <= 0.01) continue;
          const gb = blockAt(gs);
          const a = alpha * slowness * guideFade;
          block(gb.x, gb.y, { size: blockSize, lean: gb.lean, alpha: a, eyes: false });
          drawSpear(spearTipAt(gs), spearY, a * 1.1);
        }
      }

      // Small takeoff dust specks that also slow down on the exact same simulation clock
      if (s > 0.02 && s < 0.85 && guideFade > 0.01) {
        const dustAlpha = Math.sin(clamp(s / 0.85) * Math.PI) * 0.65 * guideFade;
        c.save();
        c.fillStyle = `rgba(230,250,240,${dustAlpha})`;
        for (const [dx, dy, r] of [
          [-28, -18, 9],
          [-54, -36, 7],
          [-18, -48, 5.5],
        ] as const) {
          c.beginPath();
          c.arc(104 + dx * s * 2.1, floorY - 8 + dy * s * 1.8, r * (1 - s * 0.4), 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      }

      // Draw spear and leaping block
      if (reset < 0.01) drawSpear(spearTipAt(s), spearY);
      const b = blockAt(s);
      const bx = reset > 0 ? mix(656, 104, reset) : b.x;
      const by = reset > 0 ? floorY : b.y;
      const bLean = reset > 0 ? 0 : b.lean;
      block(bx, by, { size: blockSize, lean: bLean });
    },
  },
});
