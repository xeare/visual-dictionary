import { defineWord } from '../../dictionary/word';
import { drawFigure, walkingFeet } from '../../pictures/figure';

type Point = [x: number, y: number];
const [loop, speed, runner, ground] = [3, 300, 300, 456];
const chest: Point = [runner + 14, 268];
const pull = 220;
/** Coins along the road: distance and height on the picture. None of them touches the runner's own path. */
const coins: Point[] = [
  [40, 96],
  [150, 70],
  [262, 100],
  [380, 64],
  [490, 98],
  [600, 72],
  [712, 102],
  [830, 66],
];

export default defineWord({
  name: 'Pickup magnet',
  summary: 'Coins fly into the player',
  meaning:
    'Coins and loot near the player lift off and speed up into them, so collecting feels generous and nobody has to touch every single coin exactly.',
  ask: 'Add a pickup magnet: when the player comes within a short radius, items fly to them, starting slowly and speeding up until they are collected. Do not slow them down near the player.',
  right: ['Coins speed up the closer they get', 'Only nearby items are pulled'],
  wrong: ['Coins left just out of reach', 'Items that slow down as they arrive (that is smoothing)'],
  searches:
    'loot magnet coin attraction vacuum suck collect item auto pickup xp orbs gems fly to player attract missed coins tedious survivors',
  confusedWith: ['smoothing', 'particles', 'breadcrumbing', 'coin-fly-to-counter', 'loot-fountain'],
  order: 82,
  picture: {
    kind: 'motion',
    background: '#1f7fa6',
    loop,
    still: 0.5,
    frames: [0.2, 0.35, 0.5, 0.65, 0.8],
    draw(pen, time, on) {
      const { c, floor } = pen;
      floor(ground);
      c.fillStyle = '#fff3';
      for (let i = -2; i < 14; i++) c.fillRect(i * 100 - ((time * speed) % 100), ground, 7, 24);
      if (on) {
        // Faint: how far the magnet reaches
        c.fillStyle = '#ffffff1f';
        c.strokeStyle = '#ffffff88';
        c.lineWidth = 6;
        c.setLineDash([4, 18]);
        c.lineCap = 'round';
        c.beginPath();
        c.arc(...chest, pull, 0, 7);
        c.fill();
        c.stroke();
        c.setLineDash([]);
      }
      const coin = ([x, y]: Point, size: number, alpha: number) => {
        c.save();
        c.globalAlpha = alpha;
        c.translate(x, y);
        c.fillStyle = '#c9781a';
        c.beginPath();
        c.arc(0, 0, size, 0, 7);
        c.fill();
        c.fillStyle = '#ffd23f';
        c.beginPath();
        c.arc(-2, -2, size * 0.82, 0, 7);
        c.fill();
        c.fillStyle = '#fff2b0';
        c.fillRect(-size * 0.2, -size * 0.45, size * 0.3, size * 0.9);
        c.restore();
      };
      /** Where a coin is `moment` seconds in, or null once it is collected. */
      const coinAt = ([distance, y]: Point, moment: number): Point | null => {
        const length = loop * speed;
        const x = ((((distance - moment * speed + 60) % length) + length) % length) - 60;
        if (!on) return [x, y];
        const caught = chest[0] + Math.sqrt(pull ** 2 - (chest[1] - y) ** 2);
        const part = (caught - x) / speed / 0.62;
        if (part <= 0) return [x, y];
        if (part >= 1) return null;
        const near = part ** 2.4;
        return [x + (chest[0] - x) * near, y + (chest[1] - y) * near];
      };
      const travelled = time * speed;
      const stride = 75;
      const swing = Math.sin((travelled / (stride * 2)) * Math.PI * 2);
      const hip: Point = [runner, ground - 116 + Math.abs(swing) * 6];
      const feet = walkingFeet(travelled, stride).map(({ x, lift }): Point => [
        runner + (x - travelled) * 1.15,
        ground - 10 - lift * 44,
      ]) as [Point, Point];
      drawFigure(pen, {
        hip,
        feet,
        lean: 0.2,
        hands: [
          [hip[0] + 18 - swing * 56, hip[1] - 36],
          [hip[0] + 18 + swing * 56, hip[1] - 36],
        ],
      });
      for (const each of coins) {
        const now = coinAt(each, time);
        if (!now) continue;
        const [x, y] = now;
        for (let i = 5; i >= 1; i--) {
          const before = coinAt(each, time - i * 0.035);
          if (!before || !on || y === each[1] || before[0] < x - 200) continue;
          // Marks at equal moments, seen as if the world stood still
          coin(before, 24 - i * 1.5, 0.34 - i * 0.05);
        }
        coin([x, y], 27, 1);
      }
    },
  },
});
