import { defineWord } from '../../dictionary/word';
import type { Pen } from '../../pictures/picture';

const [loop, opens, closes] = [3.6, 0.35, 2.9];
const colors = ['#ff6b57', '#ffc93c', '#6bd36b', '#4ec3e0', '#a98bf0', '#f08ac0'];
/** Which wedge the pointer is over, and from when. */
const path: [from: number, wedge: number][] = [
  [0.75, 0],
  [1.25, 1],
  [1.75, 2],
];

/** Simple pictures of things to choose: sword, coin, leaf, drop, moon, heart. */
function icon({ c }: Pen, which: number, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.fillStyle = c.strokeStyle = '#17130f';
  c.lineWidth = 0.28;
  c.lineCap = 'round';
  c.beginPath();
  if (which === 0) {
    c.moveTo(-0.7, 0.7);
    c.lineTo(0.75, -0.75);
    c.moveTo(-0.65, 0.05);
    c.lineTo(-0.05, 0.65);
    c.stroke();
  } else if (which === 1) {
    c.arc(0, 0, 0.75, 0, 7);
    c.arc(0, 0, 0.4, 7, 0, true);
    c.fill();
  } else if (which === 2) {
    c.moveTo(-0.8, 0.8);
    c.quadraticCurveTo(-0.9, -0.8, 0.85, -0.85);
    c.quadraticCurveTo(0.8, 0.8, -0.8, 0.8);
    c.fill();
  } else if (which === 3) {
    c.moveTo(0, -0.95);
    c.bezierCurveTo(1.1, 0.4, 0.6, 0.9, 0, 0.9);
    c.bezierCurveTo(-0.6, 0.9, -1.1, 0.4, 0, -0.95);
    c.fill();
  } else if (which === 4) {
    c.arc(0, 0, 0.8, 0.6, 5.2);
    c.quadraticCurveTo(-0.3, 0, 0.66, 0.45);
    c.fill();
  } else {
    c.moveTo(0, 0.8);
    c.bezierCurveTo(-1.4, -0.2, -0.7, -1.1, 0, -0.4);
    c.bezierCurveTo(0.7, -1.1, 1.4, -0.2, 0, 0.8);
    c.fill();
  }
  c.restore();
}

export default defineWord({
  name: 'Radial menu',
  summary: 'Choices in a ring around you',
  meaning:
    'The choices are arranged in a circle around the middle, like slices of a pie. You flick toward one to pick it, so every choice is equally close and easy to remember by direction.',
  ask: 'Use a radial menu: 4 to 8 equal wedges in a ring, opened by holding a button. Highlight the wedge the stick or pointer is aimed at, and choose it on release.',
  right: ['Every choice is the same distance away', 'The wedge you point at clearly stands out'],
  wrong: [
    'A long list you scroll through',
    'More than 8 thin slices',
    'Having to hit the small icon exactly',
  ],
  searches:
    'weapon wheel pie menu circle selection gta emote wheel controller stick quick select ring inventory round menu',
  confusedWith: ['cooldown-sweep', 'minimap', 'button-states', 'hotbar', 'inventory-grid', 'skill-tree'],
  order: 60,
  picture: {
    kind: 'motion',
    background: '#3b2f5e',
    loop,
    still: 2.1,
    frames: [0.2, 0.55, 1.05, 1.55, 2.1],
    draw(pen, time, on) {
      const { c, ease, mix } = pen;
      const open = ease((time - opens) / 0.2) * (1 - ease((time - closes) / 0.2));
      const step = path.findLastIndex(([from]) => time >= from);
      const chosen = step < 0 ? -1 : path[step]![1];
      const [cx, cy] = [380, 260];
      pen.block(cx, cy + 40, { size: 84 });
      if (open <= 0) return;
      c.save();
      c.globalAlpha = open;
      if (!on) {
        for (let i = 0; i < 6; i++) {
          const y = 40 + i * 74;
          c.fillStyle = i === chosen ? colors[i]! : '#e9e4f4';
          c.beginPath();
          c.roundRect(40, y, 210, 64, 10);
          c.fill();
          icon(pen, i, 84, y + 32, 21);
          c.fillStyle = '#17130f99';
          c.fillRect(124, y + 25, 96, 14);
        }
        c.restore();
        return;
      }
      const slice = (Math.PI * 2) / 6;
      for (let i = 0; i < 6; i++) {
        const since = time - (path.find(([, wedge]) => wedge === i)?.[0] ?? 0);
        const out = i === chosen ? ease(since / 0.12) : 0;
        const middle = -Math.PI / 2 + i * slice;
        const [inner, outer] = [96, mix(204, 236, out) * mix(0.6, 1, open)];
        c.fillStyle = i === chosen ? colors[i]! : '#e9e4f4';
        c.beginPath();
        c.arc(cx, cy, outer, middle - slice / 2 + 0.025, middle + slice / 2 - 0.025);
        c.arc(cx, cy, inner, middle + slice / 2 - 0.05, middle - slice / 2 + 0.05, true);
        c.fill();
        const r = (inner + outer) / 2;
        icon(pen, i, cx + Math.cos(middle) * r, cy + Math.sin(middle) * r, mix(27, 36, out));
      }
      if (chosen >= 0) {
        const [from, wedge] = path[step]!;
        const before = step ? path[step - 1]![1] : wedge;
        const way = -Math.PI / 2 + mix(before, wedge, ease((time - from) / 0.15)) * slice;
        pen.arrow(
          [
            [cx + Math.cos(way) * 58, cy + Math.sin(way) * 58],
            [cx + Math.cos(way) * 84, cy + Math.sin(way) * 84],
          ],
          11,
        );
      }
      c.restore();
    },
  },
});
