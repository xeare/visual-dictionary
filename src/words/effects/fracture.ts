import { defineWord } from '../../dictionary/word';

/** The block cut into uneven pieces around where it is hit, each with its own path. */
const hit: [number, number] = [330, 250];
const rings = [0, 52, 118, 250];
const slices = 11;
const random = (a: number, b: number) => Math.abs(Math.sin(a * 127.1 + b * 311.7) * 43758.5) % 1;
const corner = (ring: number, slice: number): [number, number] => {
  const wrapped = slice % slices;
  const angle = ((wrapped + (ring ? (random(ring, wrapped) - 0.5) * 0.34 : 0)) / slices) * Math.PI * 2;
  const far = rings[ring]! * (0.88 + random(wrapped, ring + 4) * 0.24);
  const clip = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
  return [clip(hit[0] + Math.cos(angle) * far, 310, 510), clip(hit[1] + Math.sin(angle) * far, 190, 430)];
};
/** Four corners around a point; slivers are left out. */
const areaOf = (points: [number, number][]) =>
  Math.abs(
    points.reduce((sum, [x, y], i) => sum + x * points[(i + 1) % 4]![1] - points[(i + 1) % 4]![0] * y, 0),
  ) / 2;
const pieces = rings
  .slice(1)
  .flatMap((_, ring) =>
    Array.from({ length: slices }, (_, slice) => {
      const points = [
        corner(ring, slice),
        corner(ring, slice + 1),
        corner(ring + 1, slice + 1),
        corner(ring + 1, slice),
      ];
      const middle = [0, 1].map((k) => points.reduce((sum, point) => sum + point[k as 0 | 1], 0) / 4) as [
        number,
        number,
      ];
      const [dx, dy] = [middle[0] - hit[0], middle[1] - hit[1]];
      const force = 520 / (1 + Math.hypot(dx, dy) / 70);
      return {
        points,
        middle,
        // Its thickness lying flat, so it rests on the ground instead of in it
        size: Math.sqrt(areaOf(points)) * 0.42,
        speed: [
          force * (0.75 + random(slice, ring) * 0.8) + dx * 0.7,
          dy * 1.7 - 110 - random(ring, slice) * 190,
        ] as const,
        spin: (random(slice + 3, ring) - 0.5) * 9,
        shade: 44 + random(ring + 9, slice) * 14,
      };
    }),
  )
  .filter(({ points }) => areaOf(points) > 320);
export default defineWord({
  name: 'Fracture',
  summary: 'Breaks into real pieces',
  meaning:
    'An object splits into many uneven chunks that fly, tumble and pile up, small near the hit and bigger farther away, instead of simply vanishing.',
  ask: 'Fracture the object when it is hit: split it into uneven chunks, smaller near the impact, push them away from the hit, and let them tumble and settle.',
  right: ['Small pieces at the hit, large ones far from it', 'Pieces fly away from the impact'],
  wrong: ['The object vanishing in a puff', 'Equal, regular pieces like a cut cake'],
  searches:
    'break breaking shatter destruction glass smash explode debris chunks rubble destroy wall crumble voronoi',
  confusedWith: [
    'ragdoll',
    'dissolve',
    'particles',
    'hit-stop',
    'debris-burst',
    'kintsugi',
    'armor-break',
    'frozen-solid',
    'cracked-mud',
    'splitting-enemy',
    'crumbling-platform',
    'cracked-glass',
  ],
  order: 100,
  picture: {
    kind: 'motion',
    background: '#4f7d5a',
    loop: 3.2,
    still: 0.86,
    frames: [0.45, 0.68, 0.86, 1.1, 2],
    draw({ c, floor, clamp }, time, on) {
      const ground = 430;
      floor(ground);
      const since = time - 0.6;
      if (since < 0 || (!on && since < 0.12)) {
        c.fillStyle = 'hsl(18 52% 50%)';
        c.fillRect(310, 190, 200, 240);
      } else if (on) {
        for (const { points, middle, speed, spin, shade, size } of pieces) {
          // Falls, bounces once, then lies still
          const drop = (t: number) => middle[1] + speed[1] * t + 700 * t * t;
          const rest = ground - size;
          const lands =
            (-speed[1] + Math.sqrt(speed[1] ** 2 + 4 * 700 * Math.max(0, rest - middle[1]))) / 1400;
          const air = Math.min(since, lands);
          const after = clamp((since - lands) / 0.3);
          const x = middle[0] + speed[0] * (air + after * 0.09);
          const y = since < lands ? drop(since) : rest - Math.sin(after * Math.PI) * 24;
          c.save();
          c.translate(x, y);
          c.rotate(spin * (air + after * 0.1));
          c.fillStyle = `hsl(18 52% ${shade}%)`;
          c.strokeStyle = '#5a2414';
          c.lineWidth = 2;
          c.beginPath();
          for (const [px, py] of points) c.lineTo(px - middle[0], py - middle[1]);
          c.closePath();
          c.fill();
          c.stroke();
          c.restore();
        }
      }
      // The ball that hits it
      const x =
        since < 0
          ? hit[0] - 48 + since * 780
          : on
            ? hit[0] - 48 + since * 230
            : hit[0] - 48 + Math.min(since, 0.12) * 60;
      const fall = Math.min(ground - 38, hit[1] + Math.max(0, since) ** 2 * 520);
      c.fillStyle = '#20262e';
      c.beginPath();
      c.arc(x, fall, 38, 0, 7);
      c.fill();
    },
  },
});
