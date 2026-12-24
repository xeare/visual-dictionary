import { defineWord } from '../../dictionary/word';

const CARDS = ['#ff6b6b', '#ffbe3d', '#4ce0a0', '#4cc9f0', '#b388ff'];

function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawCard(c: CanvasRenderingContext2D, cx: number, bottomY: number, color: string, alpha = 1) {
  const w = 94;
  const h = 110;
  const x = cx - w / 2;
  const y = bottomY - h;

  c.save();
  c.globalAlpha = alpha;

  // Soft drop shadow for solid cards
  if (alpha > 0.8) {
    c.fillStyle = 'rgba(0, 0, 0, 0.28)';
    roundRect(c, x + 3, y + 7, w, h, 15);
    c.fill();
  }

  // Card body
  c.fillStyle = color;
  roundRect(c, x, y, w, h, 15);
  c.fill();

  // Subtle top sheen
  c.fillStyle = 'rgba(255, 255, 255, 0.24)';
  roundRect(c, x + 10, y + 10, w - 20, 14, 7);
  c.fill();

  // Simple UI card bars so it reads as a group of interface cards/blocks
  c.fillStyle = 'rgba(20, 38, 36, 0.26)';
  roundRect(c, x + 14, y + 40, w - 28, 10, 5);
  c.fill();
  roundRect(c, x + 14, y + 58, w - 40, 10, 5);
  c.fill();
  roundRect(c, x + 14, y + 76, w - 32, 10, 5);
  c.fill();

  // Crisp subtle rim
  c.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  c.lineWidth = 2;
  roundRect(c, x + 1, y + 1, w - 2, h - 2, 14);
  c.stroke();

  c.restore();
}

export default defineWord({
  name: 'Staggered timing',
  summary: 'Items move in a cascading wave',
  meaning:
    'Instead of moving a group of items in robotic unison, each one starts a short beat after the last. That slight offset turns lists, cards, and squad moves into a smooth, choreographed wave.',
  ask: 'Use staggered timing: delay each item in the group by 40 to 80 ms using the same rise curve so they form a crisp cascading wave, never launching all at once.',
  right: [
    'Items form a clean diagonal wave as they rise',
    'Every item uses the same smooth motion, just offset in time',
  ],
  wrong: [
    'Every item starts and lands together in a rigid flat wall',
    'Changing only one item’s speed curve (that is easing or ease out)',
  ],
  searches:
    'cascade wave stagger delay offset sequence domino ui cards choreographed unison list menu ripple reveal group items beat one after another',
  confusedWith: ['easing', 'ease-out', 'typewriter-text', 'card-flip-reveal'],
  order: 8,
  picture: {
    kind: 'motion',
    background: '#1e3d3a',
    loop: 2.0,
    still: 0.65,
    frames: [0.15, 0.42, 0.65, 0.88, 1.25],
    draw({ c, clamp, ease }, time, on) {
      const bottomY = 448;
      const topY = 192;
      const centerStart = 0.4;
      const dur = 0.5;
      const stagger = on ? 0.1 : 0;
      const t = time > 1.75 ? 0 : time;

      const cardX = (i: number) => 136 + i * 122;
      const cardY = (i: number, at: number) => {
        const start = centerStart + (i - 2) * stagger;
        const u = clamp((at - start) / dur);
        return bottomY + (topY - bottomY) * ease(u);
      };

      // Upper target shelf line (dashed)
      c.save();
      c.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      c.lineWidth = 3;
      c.setLineDash([10, 8]);
      c.beginPath();
      c.moveTo(64, topY);
      c.lineTo(696, topY);
      c.stroke();
      c.restore();

      // Lower starting baseline
      c.strokeStyle = 'rgba(255, 255, 255, 0.48)';
      c.lineWidth = 4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(64, bottomY);
      c.lineTo(696, bottomY);
      c.stroke();

      // Vertical rise-path rails behind each card
      for (let i = 0; i < CARDS.length; i++) {
        const x = cardX(i);
        c.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x, topY);
        c.lineTo(x, bottomY);
        c.stroke();
      }

      // Faint ghost traces showing recent positions along each vertical path
      CARDS.forEach((color, i) => {
        const x = cardX(i);
        const nowY = cardY(i, t);
        for (const [dt, alpha] of [
          [0.18, 0.12],
          [0.09, 0.24],
        ] as const) {
          const prevY = cardY(i, t - dt);
          if (prevY - nowY > 6) {
            drawCard(c, x, prevY, color, alpha);
          }
        }
      });

      // Subtle connecting wave line through card centers to highlight flat unison vs diagonal cascade
      c.save();
      c.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      c.lineWidth = 3;
      c.setLineDash([6, 6]);
      c.beginPath();
      CARDS.forEach((_, i) => {
        const x = cardX(i);
        const y = cardY(i, t) - 55;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      });
      c.stroke();
      c.restore();

      // Five main cards
      CARDS.forEach((color, i) => {
        drawCard(c, cardX(i), cardY(i, t), color, 1);
      });
    },
  },
});
