import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Knockback',
  summary: 'Hits push the target back',
  meaning:
    'A hit pushes the target backward away from the blow, sliding to a stop instead of standing still. The distance and speed tell you how heavy the strike was.',
  ask: 'Add knockback on hit: push the target away from the strike with an initial burst that eases to a stop over about 0.2 to 0.4 seconds, never teleporting or sliding forever.',
  right: ['Fast launch away from the blow, slowing to a stop', 'Stronger hits push the target farther'],
  wrong: [
    'Target stays rooted like a brick',
    'Snapping straight to the end spot with no slide',
    'Going limp and tumbling (that is ragdoll)',
  ],
  searches:
    'pushback push back shove launch recoil stagger skid slide knocked back spongey damage sponge hit reaction impact force punchy smash fighting game',
  confusedWith: [
    'hit-stop',
    'hit-flash',
    'ragdoll',
    'hit-reaction',
    'recoil',
    'hitstun',
    'launch',
    'block-pushback',
    'collision-knockback',
  ],
  order: 20,
  picture: {
    kind: 'motion',
    background: '#26539e',
    loop: 2.2,
    still: 0.78,
    frames: [0.28, 0.5, 0.64, 0.9, 1.35],
    draw({ c, block, floor, arrow, ease, mix, clamp }, time, on) {
      const floorY = 430;
      const impact = 0.48;
      const slideDuration = 0.8;
      const resetStart = 1.65;
      const resetDuration = 0.4;
      const reset = ease((time - resetStart) / resetDuration);

      floor(floorY);

      const [enemyW, enemyH] = [112, 126];
      const drawEnemy = (x: number, y: number, lean = 0, alpha = 1, eyes = alpha === 1) => {
        c.save();
        c.globalAlpha = alpha;
        c.translate(x, y);
        c.transform(1, 0, -lean, 1, 0, 0);
        c.fillStyle = '#f05c4e';
        c.beginPath();
        c.roundRect(-enemyW / 2, -enemyH, enemyW, enemyH, 16);
        c.fill();
        if (eyes) {
          c.fillStyle = '#17130f';
          for (const side of [-0.3, -0.08]) {
            c.beginPath();
            c.ellipse(enemyW * side, -enemyH * 0.62, 7, 11, 0, 0, 7);
            c.fill();
          }
        }
        c.restore();
      };

      const enemyStart = 290;
      const since = Math.max(0, time - impact);
      const slideProgress = clamp(since / slideDuration);
      const knockTravel = on ? 1 - (1 - slideProgress) ** 2.6 : 0;
      const knockDistance = 360 * knockTravel * (1 - reset);
      const enemyX = enemyStart + knockDistance;
      const hopDuration = 0.28;
      const hopPhase = clamp(since / hopDuration);
      const enemyLift = on && time >= impact && since < hopDuration ? Math.sin(hopPhase * Math.PI) * 32 : 0;
      const enemyLean = on && time >= impact ? 0.25 * (1 - slideProgress) ** 1.5 * (1 - reset) : 0;

      // Guides, skid marks, and dust when knockback is on
      if (on && time >= impact && reset < 1) {
        const guideAlpha = 1 - ease((time - 1.56) / 0.14);

        // Faint ghost at original impact spot
        drawEnemy(enemyStart, floorY, 0, 0.24 * guideAlpha, false);
        c.save();
        c.globalAlpha = 0.48 * guideAlpha;
        c.strokeStyle = '#fff';
        c.lineWidth = 3.5;
        c.setLineDash([9, 7]);
        c.beginPath();
        c.roundRect(enemyStart - enemyW / 2, floorY - enemyH, enemyW, enemyH, 16);
        c.stroke();
        c.restore();

        // Intermediate trail ghost only while in motion
        const movingFade = 1 - ease((slideProgress - 0.7) / 0.25);
        if (knockDistance > 110 && movingFade > 0.02) {
          drawEnemy(
            enemyStart + knockDistance * 0.48,
            floorY - enemyLift * 0.65,
            enemyLean * 0.7,
            0.16 * movingFade * guideAlpha,
            false,
          );
        }

        // Ground skid marks bridging start to current feet
        if (knockDistance > 16) {
          c.save();
          const skidEnd = enemyX - enemyW * 0.36;
          const grad = c.createLinearGradient(enemyStart, 0, skidEnd, 0);
          grad.addColorStop(0, `rgba(255,255,255,${0.14 * guideAlpha})`);
          grad.addColorStop(1, `rgba(255,255,255,${0.82 * guideAlpha})`);
          c.strokeStyle = grad;
          c.lineCap = 'round';
          for (const [dy, lw] of [
            [3, 8],
            [13, 4.5],
          ] as const) {
            c.lineWidth = lw;
            c.beginPath();
            c.moveTo(enemyStart, floorY + dy);
            c.lineTo(skidEnd, floorY + dy);
            c.stroke();
          }
          c.restore();
        }

        // Clean directional arrow spanning the gap without overlapping the enemy
        const arrowStart = enemyStart + enemyW / 2 + 12;
        const arrowEnd = enemyX - enemyW / 2 - 34;
        if (arrowEnd - arrowStart > 22) {
          c.save();
          c.globalAlpha = 0.85 * guideAlpha;
          arrow(
            [
              [arrowStart, floorY - enemyH * 0.5],
              [arrowEnd, floorY - enemyH * 0.5],
            ],
            7.5,
          );
          c.restore();
        }

        // Dust puffs kicking up behind the skidding heels
        if (since > 0.16 && since < 0.72) {
          const dustLife = clamp((since - 0.16) / 0.56);
          const dustAlpha = Math.sin(dustLife * Math.PI) * 0.78 * guideAlpha;
          c.save();
          c.fillStyle = `rgba(255,255,255,${dustAlpha})`;
          for (let i = 0; i < 3; i++) {
            const px = enemyX - enemyW / 2 - 8 - i * 26 - dustLife * (16 + i * 10);
            const py = floorY - 10 - i * 8 - dustLife * (18 + i * 7);
            const r = (14 - i * 2.8) * (0.65 + dustLife * 0.55);
            c.beginPath();
            c.arc(px, py, r, 0, Math.PI * 2);
            c.fill();
          }
          c.restore();
        }
      }

      drawEnemy(enemyX, floorY - enemyLift, enemyLean);

      // Attacker (100% identical in without and with)
      const chargeStart = 0.1;
      const charge = clamp((time - chargeStart) / (impact - chargeStart));
      const attackerX =
        time < impact
          ? mix(74, 168, charge ** 2.2)
          : time < resetStart
            ? 168 - clamp(since / 0.12) * 6
            : mix(162, 74, reset);
      const attackerLean =
        time < impact
          ? 0.2 * charge ** 1.5
          : time < resetStart
            ? 0.14 * Math.exp(-4 * since) + 0.04
            : 0.04 * (1 - reset);
      const attackerStretch =
        time >= impact && time < impact + 0.12 ? 1 - 0.1 * Math.sin(((time - impact) / 0.12) * Math.PI) : 1;

      block(attackerX, floorY, { size: 108, lean: attackerLean, stretch: attackerStretch });

      // Crisp shared contact lines right on impact (identical in without and with)
      if (time >= impact && time < impact + 0.12) {
        const spark = 1 - (time - impact) / 0.12;
        const contactX = enemyStart - enemyW / 2;
        c.save();
        c.strokeStyle = `rgba(255,246,208,${spark})`;
        c.lineWidth = 6.5;
        c.lineCap = 'round';
        for (const angle of [-0.95, -0.45, 0.45, 0.95]) {
          const r1 = 14 + (1 - spark) * 14;
          const r2 = 38 + (1 - spark) * 26;
          c.beginPath();
          c.moveTo(contactX + Math.cos(angle) * r1, floorY - enemyH * 0.5 + Math.sin(angle) * r1);
          c.lineTo(contactX + Math.cos(angle) * r2, floorY - enemyH * 0.5 + Math.sin(angle) * r2);
          c.stroke();
        }
        c.restore();
      }
    },
  },
});
