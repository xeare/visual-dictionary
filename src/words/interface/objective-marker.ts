import { defineWord } from '../../dictionary/word';

const [loop, ground, goal, speed] = [4, 440, 1330, 330];

export default defineWord({
  name: 'Objective marker',
  summary: 'Floating sign points to the goal',
  meaning:
    'A bright symbol floats over the place you should go, often with the distance. When the place is off the screen, the symbol waits at the edge with an arrow pointing that way.',
  ask: 'Add an objective marker: a bright diamond above the goal with the distance in meters. When the goal is off screen, pin it to the screen edge with an arrow pointing toward it.',
  right: ['You can always tell which way to go', 'The distance counts down as you get closer'],
  wrong: [
    'It vanishes when the goal is off screen',
    'A dozen markers at once',
    'It covers the thing it points at',
  ],
  searches:
    'waypoint quest marker where do i go lost arrow diamond distance meters destination guide indicator off screen pointer skyrim compass',
  confusedWith: [
    'minimap',
    'lock-on-reticle',
    'alert-icon',
    'damage-direction-indicator',
    'rally-point',
    'button-prompt',
    'compass-bar',
    'off-screen-indicator',
    'landmark',
    'loot-beam',
  ],
  order: 72,
  picture: {
    kind: 'motion',
    background: '#8ed0c0',
    loop,
    still: 0.9,
    frames: [0.2, 0.9, 1.6, 2.4, 3.2],
    draw(pen, time, on) {
      const { c, block, floor, clamp } = pen;
      const walked = Math.min(time, 3) * speed;
      const view = walked;
      // Hills and trees slide past
      c.fillStyle = '#68b3a2';
      for (let i = 0; i < 9; i++) {
        c.beginPath();
        c.arc(i * 300 - view * 0.4, 470, 170, 0, 7);
        c.fill();
      }
      for (let i = 0; i < 12; i++) {
        const x = 90 + i * 210 - view;
        if (Math.abs(x + view - goal) < 130) continue;
        c.fillStyle = '#7a4a2a';
        c.fillRect(x - 10, 340, 20, 110);
        c.fillStyle = '#2f7f5a';
        c.beginPath();
        c.arc(x, 316, 52, 0, 7);
        c.fill();
      }
      c.fillStyle = '#4f9a5a';
      c.fillRect(-900, ground, 3000, 900);
      floor(ground + 26);
      // The goal: a chest
      const x = goal - view;
      c.fillStyle = '#8a4f22';
      c.fillRect(x - 58, ground - 78, 116, 78);
      c.fillStyle = '#b56b30';
      c.beginPath();
      c.roundRect(x - 64, ground - 108, 128, 46, [24, 24, 0, 0]);
      c.fill();
      c.fillStyle = '#ffd23c';
      c.fillRect(x - 12, ground - 80, 24, 30);
      const moving = time < 3 ? Math.abs(Math.sin(time * 11)) * 12 : 0;
      block(190, ground - moving, { size: 96, lean: time < 3 ? 0.08 : 0 });
      if (!on) return;
      const away = Math.max(0, Math.round((x - 340) / 24));
      const pinned = x > 640;
      const mx = Math.min(x, 640);
      const my = pinned ? 190 : 230 + Math.sin(time * 5) * 7;
      c.fillStyle = '#17130f';
      c.strokeStyle = '#17130f';
      c.lineWidth = 16;
      c.lineJoin = 'round';
      const diamond = () => {
        c.beginPath();
        c.moveTo(mx, my - 50);
        c.lineTo(mx + 42, my);
        c.lineTo(mx, my + 50);
        c.lineTo(mx - 42, my);
        c.closePath();
      };
      diamond();
      c.stroke();
      c.fillStyle = '#ffe14a';
      c.fill();
      c.fillStyle = '#17130f';
      c.beginPath();
      c.arc(mx, my, 13, 0, 7);
      c.fill();
      if (pinned) {
        const nudge = 6 * clamp(Math.sin(time * 6));
        c.beginPath();
        c.moveTo(mx + 62 + nudge, my - 30);
        c.lineTo(mx + 98 + nudge, my);
        c.lineTo(mx + 62 + nudge, my + 30);
        c.closePath();
        c.lineWidth = 14;
        c.stroke();
        c.fillStyle = '#ffe14a';
        c.fill();
      }
      c.font = '900 44px "Arial Black", system-ui, sans-serif';
      c.textAlign = 'center';
      c.lineWidth = 12;
      c.strokeText(`${away} m`, mx - (pinned ? 6 : 0), my - 68);
      c.fillStyle = '#fff';
      c.fillText(`${away} m`, mx - (pinned ? 6 : 0), my - 68);
    },
  },
});
