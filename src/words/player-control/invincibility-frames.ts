import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Invincibility frames',
  summary: 'Blinks and ignores follow-up hits',
  meaning:
    'Right after taking a hit or starting a dodge, the character becomes untouchable for a short window, often blinking to show it. Follow-up attacks pass harmlessly through instead of draining all your health at once.',
  ask: 'Add invincibility frames: grant 0.5 to 1 second of blinking immunity after taking a hit, or 0.2 to 0.4 seconds mid-dodge, so overlapping attacks pass through instead of dealing damage every frame.',
  right: [
    'The character blinks (at most 3 times a second) or turns semi-transparent while immune',
    'A second hazard passes straight through with no hit reaction',
    'Solid appearance returns as soon as the safe window ends',
  ],
  wrong: [
    'Standing in a hazard drains health every frame and kills instantly',
    'A single white flash with no follow-up protection (that is hit flash)',
    'Staying immune so long you can walk through whole rooms untouched',
  ],
  searches:
    'iframes i-frames mercy invulnerability blink blinking flicker flickering ghost pass through dodge roll immune immunity damage cooldown instant death shredded stunlock multi-hit unfair dark souls megaman',
  confusedWith: ['hit-flash', 'coyote-time', 'animation-canceling', 'dodge-roll', 'hyper-armor'],
  order: 100,
  picture: {
    kind: 'motion',
    background: '#46525e',
    loop: 2.4,
    still: 1.16,
    frames: [0.26, 0.52, 0.78, 1.16, 1.6],
    draw({ c, block, floor, arrow, ease, mix, clamp }, time, on) {
      const floorY = 396;
      const playerBaseX = 448;
      const playerSize = 122;
      const orbY = floorY - playerSize * 0.5;
      const orbSpeed = 410;
      const contactX = 366;

      const hit1 = 0.5;
      const iframeStart = 0.58;
      const hit2 = 0.96;
      const iframeEnd = 1.48;
      const resetStart = 2.02;
      const reset = ease((time - resetStart) / 0.32);

      floor(floorY);

      const orb1X = contactX + (time - hit1) * orbSpeed;
      const orb2X = contactX + (time - hit2) * orbSpeed;

      const inIframes = on && time >= iframeStart && time < iframeEnd;
      const blinkPhase = ((time - iframeStart) / 0.36) % 1;
      const ghostPhase = blinkPhase < 0.64;
      const playerAlpha = inIframes ? (ghostPhase ? 0.3 : 0.78) : 1;

      // Hit 1 recoil (identical in without and with)
      const hit1Phase = clamp((time - hit1) / 0.17);
      const hit1Pulse = time >= hit1 && time < hit1 + 0.17 ? Math.sin(hit1Phase ** 0.5 * Math.PI) : 0;

      // Hit 2 knockdown (without only)
      const tookHit2 = !on && time >= hit2;
      const hit2Since = Math.max(0, time - hit2);
      const hit2Knock = tookHit2 ? (1 - (1 - clamp(hit2Since / 0.28)) ** 2.4) * (1 - reset) : 0;
      const hit2Slump = tookHit2 ? clamp((hit2Since - 0.1) / 0.25) * (1 - reset) : 0;

      const playerX = playerBaseX + hit1Pulse * 20 + hit2Knock * 66;
      const playerStretch = tookHit2 ? mix(1, 0.64, hit2Knock) : 1 - hit1Pulse * 0.14;
      const playerLean = tookHit2 ? mix(0.3, 0.18, hit2Slump) * (1 - reset) : hit1Pulse * 0.22;
      const hurtEyes = tookHit2 && reset < 0.8;

      const drawHeart = (cx: number, cy: number, filled: boolean) => {
        const s = 19;
        c.save();
        c.translate(cx, cy);
        c.beginPath();
        c.moveTo(0, s * 0.92);
        c.bezierCurveTo(-s * 1.35, s * 0.15, -s * 1.25, -s * 1.05, 0, -s * 0.35);
        c.bezierCurveTo(s * 1.25, -s * 1.05, s * 1.35, s * 0.15, 0, s * 0.92);
        c.closePath();
        if (filled) {
          c.fillStyle = '#ff5459';
          c.fill();
        } else {
          c.fillStyle = 'rgba(0,0,0,0.34)';
          c.fill();
          c.strokeStyle = 'rgba(255,255,255,0.44)';
          c.lineWidth = 3;
          c.stroke();
        }
        c.restore();
      };

      const drawOrb = (x: number, y: number) => {
        if (x < -70 || x > 830) return;
        const r = 27;
        const spikes = 8;
        const rot = time * 4.2;

        // Motion streaks trailing behind the flying orb
        c.save();
        c.strokeStyle = 'rgba(255,196,156,0.5)';
        c.lineWidth = 4;
        c.lineCap = 'round';
        for (const [dy, len, off] of [
          [-16, 32, 30],
          [0, 46, 37],
          [16, 30, 30],
        ] as const) {
          c.beginPath();
          c.moveTo(x - off, y + dy);
          c.lineTo(x - off - len, y + dy);
          c.stroke();
        }

        // Spiky red hazard silhouette
        c.translate(x, y);
        c.rotate(rot);
        c.fillStyle = '#e83838';
        c.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const a = (i * Math.PI) / spikes;
          const rad = i % 2 === 0 ? r + 13 : r - 2;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.closePath();
        c.fill();

        // Warm inner core
        c.fillStyle = '#ff7d57';
        c.beginPath();
        c.arc(0, 0, r * 0.68, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#ffe599';
        c.beginPath();
        c.arc(-5, -5, r * 0.28, 0, Math.PI * 2);
        c.fill();
        c.restore();
      };

      const drawStarburst = (
        x: number,
        y: number,
        rays: number,
        outer: number,
        inner: number,
        spin: number,
        color: string,
      ) => {
        c.fillStyle = color;
        c.beginPath();
        for (let i = 0; i < rays * 2; i++) {
          const a = (i * Math.PI) / rays + spin;
          const jitter = i % 2 === 0 ? (i % 4 === 0 ? 1.12 : 0.88) : 1;
          const rad = (i % 2 === 0 ? outer : inner) * jitter;
          const px = x + Math.cos(a) * rad;
          const py = y + Math.sin(a) * rad;
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.closePath();
        c.fill();
      };

      const drawBurst = (x: number, y: number, progress: number, big: boolean) => {
        if (progress <= 0 || progress >= 1) return;
        const fade = Math.sin(progress ** 0.42 * Math.PI);
        const scale = big ? 1.48 : 0.96;
        const grow = 0.78 + progress * 0.48;

        c.save();
        c.globalAlpha = fade;

        // Crisp outer impact starburst (red on brutal second hit, warm orange on first hit)
        drawStarburst(
          x,
          y,
          big ? 10 : 8,
          44 * scale * grow,
          19 * scale * grow,
          0.18,
          big ? '#ff463c' : '#ff9447',
        );
        // Inner golden flash
        drawStarburst(x, y, big ? 8 : 6, 28 * scale * grow, 13 * scale * grow, 0.55, '#ffd76a');
        // White-hot core
        c.fillStyle = '#fffdf0';
        c.beginPath();
        c.arc(x, y, 13 * scale * (1 - progress * 0.25), 0, Math.PI * 2);
        c.fill();

        // Detached impact spark lines shooting outward
        const sparkCount = big ? 8 : 5;
        c.strokeStyle = big ? '#ffe08a' : '#fff4cf';
        c.lineWidth = big ? 5.5 : 4;
        c.lineCap = 'round';
        for (let i = 0; i < sparkCount; i++) {
          const a = (i * Math.PI * 2) / sparkCount + 0.35;
          const r1 = (46 + progress * 24) * scale;
          const r2 = r1 + (18 - progress * 8) * scale;
          c.beginPath();
          c.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
          c.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2);
          c.stroke();
        }
        c.restore();
      };

      const drawPlayer = (x: number, y: number) => {
        const w = playerSize / Math.sqrt(playerStretch);
        const h = playerSize * playerStretch;

        c.save();
        c.translate(x, y);
        c.scale(-1, 1);
        block(0, 0, {
          size: playerSize,
          stretch: playerStretch,
          lean: -playerLean,
          alpha: playerAlpha,
          eyes: !hurtEyes,
        });

        // Crisp dashed outline while blinking in i-frames so silhouette reads cleanly at card size
        if (inIframes) {
          c.save();
          c.transform(1, 0, playerLean, 1, 0, 0);
          c.strokeStyle = ghostPhase ? 'rgba(255,246,196,0.95)' : 'rgba(255,246,196,0.48)';
          c.lineWidth = 4.5;
          c.setLineDash([12, 9]);
          c.beginPath();
          c.roundRect(-w / 2, -h, w, h, 16);
          c.stroke();
          c.restore();
        }

        // Bold X-eyes when wrecked by the second hit
        if (hurtEyes) {
          c.save();
          c.transform(1, 0, playerLean, 1, 0, 0);
          c.strokeStyle = '#17130f';
          c.lineWidth = 5;
          c.lineCap = 'round';
          for (const side of [0.08, 0.32]) {
            const ex = w * side;
            const ey = -h * 0.62;
            c.beginPath();
            c.moveTo(ex - 7, ey - 7);
            c.lineTo(ex + 7, ey + 7);
            c.moveTo(ex + 7, ey - 7);
            c.lineTo(ex - 7, ey + 7);
            c.stroke();
          }
          c.restore();
        }
        c.restore();
      };

      // Faint pass-through guide when i-frames let Orb 2 sail straight through (reads when paused)
      if (on && time >= hit2 - 0.02 && time < 1.94) {
        const guideFade = 1 - ease((time - 1.74) / 0.2);
        const trailStart = 215;
        const trailEnd = Math.min(orb2X - 46, 700);
        if (trailEnd > trailStart + 10) {
          c.save();
          c.strokeStyle = `rgba(255,255,255,${0.68 * guideFade})`;
          c.lineWidth = 5;
          c.lineCap = 'round';
          c.setLineDash([8, 12]);
          c.beginPath();
          c.moveTo(trailStart, orbY);
          c.lineTo(trailEnd, orbY);
          c.stroke();
          c.restore();
        }
        // Forward arrow emerging out the right side while the orb crosses through the ghosted block
        const arrowStart = Math.max(playerBaseX + playerSize / 2 + 14, orb2X + 46);
        const arrowEnd = arrowStart + 76;
        if (orb2X < playerBaseX + playerSize && arrowEnd < 735) {
          c.save();
          c.globalAlpha = 0.88 * guideFade;
          arrow(
            [
              [arrowStart, orbY],
              [arrowEnd, orbY],
            ],
            7,
          );
          c.restore();
        }
      }

      // Draw player first; orb 2 draws on top during pass-through for clear visual overlap
      drawPlayer(playerX, floorY);

      // Dizzy stars over knocked-out player in aftermath (without only)
      if (tookHit2 && hit2Since > 0.34 && reset < 0.7) {
        const starFade = clamp((hit2Since - 0.34) / 0.18) * (1 - reset);
        c.save();
        c.fillStyle = `rgba(255,235,140,${0.95 * starFade})`;
        for (const phase of [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3]) {
          const a = time * 4.8 + phase;
          const sx = playerX + Math.cos(a) * 42;
          const sy = floorY - playerSize * playerStretch - 28 + Math.sin(a) * 10;
          c.beginPath();
          for (let i = 0; i < 8; i++) {
            const sa = (i * Math.PI) / 4;
            const sr = i % 2 === 0 ? 10 : 4;
            const px = sx + Math.cos(sa) * sr;
            const py = sy + Math.sin(sa) * sr;
            if (i === 0) c.moveTo(px, py);
            else c.lineTo(px, py);
          }
          c.closePath();
          c.fill();
        }
        c.restore();
      }

      // Orb 1 flies until Hit 1 (identical in without and with)
      if (time < hit1) drawOrb(orb1X, orbY);
      drawBurst(386, orbY, (time - hit1) / 0.16, false);

      // Orb 2: explodes on Hit 2 in without, or flies cleanly through in with
      if (on || time < hit2) drawOrb(orb2X, orbY);
      if (!on) drawBurst(402, orbY, (time - hit2) / 0.38, true);

      // Two clean hearts in the floor band showing 2 -> 1 (both) -> 0 (without) vs 1 (with)
      const hp = time < hit1 || reset > 0.75 ? 2 : tookHit2 ? 0 : 1;
      drawHeart(playerBaseX - 30, floorY + 60, hp >= 1);
      drawHeart(playerBaseX + 30, floorY + 60, hp >= 2);
    },
  },
});
