import { defineWord } from '../../dictionary/word';
import { drawFromAbove, drawTiles } from '../../pictures/top-down';

const stops: [number, number][] = [
  [130, 110],
  [630, 110],
  [630, 410],
  [130, 410],
];
const [loop, rest] = [6, 0.45];

/** Where the guard is and which way it faces: it walks to each stop, waits, then turns to the next. */
function guardAt(time: number): [x: number, y: number, facing: number] {
  const leg = Math.floor((time / loop) * 4) % 4;
  const since = time % (loop / 4);
  const [from, to] = [stops[leg]!, stops[(leg + 1) % 4]!];
  const part = Math.min(1, since / (loop / 4 - rest));
  const turning = Math.max(0, (since - (loop / 4 - rest)) / rest);
  const quarter = Math.PI / 2;
  return [
    from[0] + (to[0] - from[0]) * part,
    from[1] + (to[1] - from[1]) * part,
    leg * quarter + quarter * turning * turning * (3 - 2 * turning),
  ];
}

export default defineWord({
  name: 'Patrol path',
  summary: 'A guard walks a fixed round',
  meaning:
    'An enemy that has not noticed you walks a set route, stop by stop, and pauses to look around. You can watch it, learn its timing, and slip past.',
  ask: 'Give the guard a patrol path: walk a fixed loop between 3 to 5 points, pause about half a second and turn at each, and return to the route after losing the player.',
  right: ['The same route every time', 'A short stop and turn at each point'],
  wrong: [
    'Standing frozen until the player shows up',
    'Wandering at random, so nothing can be learned',
    'Spinning on the spot instantly at corners',
  ],
  searches:
    'guard walks back and forth route waypoints stealth enemies stand still lifeless rounds sentry loop walking between points nav points',
  confusedWith: ['vision-cone', 'leash-range', 'path-following', 'pathfinding'],
  order: 74,
  picture: {
    kind: 'motion',
    background: '#6a5226',
    loop,
    still: 0.8,
    frames: [0.3, 0.9, 2.1, 3.5, 5.1],
    draw(pen, time, on) {
      const { c } = pen;
      drawTiles(pen);
      // What it guards
      c.fillStyle = '#0004';
      c.fillRect(308, 212, 160, 118);
      c.fillStyle = '#d9b25a';
      c.fillRect(300, 200, 160, 118);
      c.fillStyle = '#8a5a1c';
      c.fillRect(300, 246, 160, 14);
      c.fillRect(364, 236, 32, 36);
      if (!on) return drawFromAbove(pen, ...stops[0]!, 0, { size: 50, color: '#b45be0' });
      c.strokeStyle = '#fffc';
      c.lineWidth = 7;
      c.setLineDash([4, 20]);
      c.lineCap = 'round';
      c.beginPath();
      for (const stop of stops) c.lineTo(...stop);
      c.closePath();
      c.stroke();
      c.setLineDash([]);
      for (const [x, y] of stops) {
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(x, y, 17, 0, 7);
        c.fill();
        c.fillStyle = '#6a5226';
        c.beginPath();
        c.arc(x, y, 9, 0, 7);
        c.fill();
      }
      for (const back of [0.62, 0.42]) {
        const past = guardAt((time - back + loop) % loop);
        drawFromAbove(pen, ...past, { size: 46, color: '#b45be0', alpha: 0.28 });
      }
      drawFromAbove(pen, ...guardAt(time), { size: 50, color: '#b45be0' });
    },
  },
});
