import type { BlockOptions, MotionPicture, Pen } from './picture';

const width = 760;
const height = 520;
const yellow = '#ffc93c';
const ink = '#17130f';

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (amount: number) => clamp(amount) ** 2 * (3 - 2 * clamp(amount));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

function createPen(c: CanvasRenderingContext2D): Pen {
  return {
    c,
    width,
    height,
    clamp,
    ease,
    mix,
    block(x, y, options: BlockOptions = {}) {
      const { size = 92, stretch = 1, lean = 0, alpha = 1, color = yellow, eyes = alpha === 1 } = options;
      const w = size / Math.sqrt(stretch);
      const h = size * stretch;
      c.save();
      c.globalAlpha = alpha;
      c.translate(x, y);
      c.transform(1, 0, -lean, 1, 0, 0);
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(-w / 2, -h, w, h, 16);
      c.fill();
      if (eyes) {
        c.fillStyle = ink;
        for (const side of [0.08, 0.32]) {
          c.beginPath();
          c.ellipse(w * side, -h * 0.62, 6.5, 10 * Math.min(1, stretch), 0, 0, 7);
          c.fill();
        }
      }
      c.restore();
    },
    floor(y, x = -900, w = 3000) {
      c.fillStyle = '#0004';
      c.fillRect(x, y, w, 900);
    },
    arrow(points, lineWidth) {
      const [before, tip] = points.slice(-2);
      if (!before || !tip) return;
      const angle = Math.atan2(tip[1] - before[1], tip[0] - before[0]);
      const head = lineWidth * 2.6;
      const corner = (turn: number, reach: number): [number, number] => [
        tip[0] + Math.cos(angle + turn) * reach,
        tip[1] + Math.sin(angle + turn) * reach,
      ];
      c.save();
      c.strokeStyle = c.fillStyle = '#fff';
      c.lineWidth = lineWidth;
      c.lineCap = c.lineJoin = 'round';
      c.beginPath();
      for (const point of points) c.lineTo(...point);
      c.stroke();
      c.beginPath();
      c.moveTo(...corner(0, head * 1.1));
      c.lineTo(...corner(2.2, head));
      c.lineTo(...corner(-2.2, head));
      c.fill();
      c.restore();
    },
    limb(points, lineWidth, color) {
      c.strokeStyle = color;
      c.lineWidth = lineWidth;
      c.lineCap = c.lineJoin = 'round';
      c.beginPath();
      for (const point of points) c.lineTo(...point);
      c.stroke();
    },
    button(x, y, down) {
      c.fillStyle = '#0006';
      c.beginPath();
      c.roundRect(x - 62, y - 12, 124, 46, 14);
      c.fill();
      c.fillStyle = down > 0 ? '#ff5a4a' : '#ffffff';
      c.beginPath();
      c.roundRect(x - 46, y - 44 + 26 * clamp(down), 92, 44, 12);
      c.fill();
    },
    drop(time, from = 250) {
      const fall = time / 0.55;
      if (fall < 1) return [380, 430 - from * (1 - fall * fall), 1 + 0.25 * fall];
      const since = time - 0.55;
      return [380, 430, 1 - 0.42 * Math.exp(-8 * since) * Math.cos(20 * since)];
    },
  };
}

export function drawMotion(canvas: HTMLCanvasElement, picture: MotionPicture, time: number, on: boolean) {
  const c = canvas.getContext('2d');
  if (!c) return;
  const scale = Math.min(canvas.width / width, canvas.height / height);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = picture.background;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.setTransform(
    scale,
    0,
    0,
    scale,
    (canvas.width - width * scale) / 2,
    (canvas.height - height * scale) / 2,
  );
  picture.draw(createPen(c), time % picture.loop, on);
  c.restore();
}
