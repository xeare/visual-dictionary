import { defineWord } from '../../dictionary/word';
import type { Pen } from '../../pictures/picture';
import { drawFromAbove } from '../../pictures/top-down';

const loop = 6;
type Point = [number, number];
const enemies: Point[] = [
  [560, -40],
  [-330, 60],
  [330, 470],
  [-140, -420],
];
const chest: Point = [-420, 420];

/** The player walks in a circle, so the loop closes. */
const playerAt = (time: number): Point => [
  Math.cos((time / loop) * Math.PI * 2) * 120,
  Math.sin((time / loop) * Math.PI * 2) * 120,
];

/** Paths, a pond and trees, the same for the world and its map. */
function land({ c }: Pen, treeSize: number) {
  c.fillStyle = '#5a9a4a';
  c.fillRect(-1500, -1500, 3000, 3000);
  c.strokeStyle = '#d8b878';
  c.lineWidth = 74;
  c.beginPath();
  c.moveTo(-1200, 160);
  c.quadraticCurveTo(-200, 260, 60, 0);
  c.quadraticCurveTo(200, -160, 1200, -90);
  c.moveTo(40, 20);
  c.quadraticCurveTo(140, 300, 60, 1200);
  c.stroke();
  c.fillStyle = '#4ea6d8';
  c.beginPath();
  c.ellipse(330, 210, 160, 100, 0.3, 0, 7);
  c.fill();
  c.fillStyle = '#2f6a35';
  for (const [x, y] of [
    [-250, -140],
    [-330, -220],
    [-190, -240],
    [200, -330],
    [290, -270],
    [-260, 340],
    [-180, 420],
    [520, 420],
    [620, 340],
    [-520, -60],
    [480, -260],
  ] as const) {
    c.beginPath();
    c.arc(x, y, treeSize, 0, 7);
    c.fill();
  }
}

export default defineWord({
  name: 'Minimap',
  summary: 'Small map in the corner',
  meaning:
    'A little map in a corner of the screen shows the area around you from above, with dots for enemies and goals, so you know what is near even when you cannot see it.',
  ask: 'Add a minimap: a small round map in a corner, centered on the player, showing paths and simple shapes, with clear dots for enemies and goals. Leave out small details.',
  right: ['You are always in its middle', 'Enemies you cannot see yet show up on it'],
  wrong: [
    'A tiny copy of the whole scene, too detailed to read',
    'So large that it covers the action',
    'One arrow to the goal and nothing else (that is an objective marker)',
  ],
  searches:
    'radar map corner hud where am i lost dots enemies nearby navigation gta round map overview compass',
  confusedWith: [
    'objective-marker',
    'radial-menu',
    'isometric',
    'fog-of-war',
    'split-screen',
    'top-down',
    'compass-bar',
  ],
  order: 70,
  picture: {
    kind: 'motion',
    background: '#5a9a4a',
    loop,
    still: 0.6,
    frames: [0.1, 1.3, 2.5, 3.7, 4.9],
    draw(pen, time, on) {
      const { c } = pen;
      const [px, py] = playerAt(time);
      const facing = (time / loop) * Math.PI * 2 + Math.PI / 2;
      c.save();
      c.translate(380 - px, 260 - py);
      land(pen, 56);
      for (const [i, [x, y]] of enemies.entries())
        drawFromAbove(pen, x, y, i * 2 + Math.sin(time * 2 + i), { size: 42, color: '#e0563f' });
      drawFromAbove(pen, px, py, facing, { size: 42 });
      c.restore();
      if (!on) return;
      const [mx, my, r] = [592, 168, 138];
      c.save();
      c.beginPath();
      c.arc(mx, my, r, 0, 7);
      c.clip();
      c.translate(mx, my);
      c.scale(0.22, 0.22);
      c.translate(-px, -py);
      land(pen, 66);
      c.fillStyle = '#17130f40';
      c.fillRect(-1500, -1500, 3000, 3000);
      const dot = ([x, y]: Point, color: string) => {
        c.fillStyle = '#17130f';
        c.beginPath();
        c.arc(x, y, 58, 0, 7);
        c.fill();
        c.fillStyle = color;
        c.beginPath();
        c.arc(x, y, 44, 0, 7);
        c.fill();
      };
      for (const at of enemies) dot(at, '#ff4a35');
      dot(chest, '#ffffff');
      c.translate(px, py);
      c.rotate(facing);
      c.fillStyle = '#ffc93c';
      c.strokeStyle = '#17130f';
      c.lineWidth = 16;
      c.beginPath();
      c.moveTo(86, 0);
      c.lineTo(-58, 60);
      c.lineTo(-28, 0);
      c.lineTo(-58, -60);
      c.closePath();
      c.stroke();
      c.fill();
      c.restore();
      c.strokeStyle = '#17130f';
      c.lineWidth = 18;
      c.beginPath();
      c.arc(mx, my, r, 0, 7);
      c.stroke();
      c.strokeStyle = '#fff';
      c.lineWidth = 7;
      c.stroke();
    },
  },
});
