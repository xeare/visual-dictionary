import { defineWord } from '../../dictionary/word';
import { line, shape } from '../../pictures/sketch';

type Solid = [number, number, number];
/** Turns a point around one axis: 0 is x, 1 is y, 2 is z. */
function turned(p: Solid, axis: number, angle: number): Solid {
  const [a, b] = [(axis + 1) % 3, (axis + 2) % 3];
  const out: Solid = [...p];
  out[a] = p[a]! * Math.cos(angle) - p[b]! * Math.sin(angle);
  out[b] = p[a]! * Math.sin(angle) + p[b]! * Math.cos(angle);
  return out;
}
const seenFrom = (p: Solid): [x: number, y: number, depth: number] => {
  const q = turned(turned(p, 1, 0.55), 0, 0.42);
  return [380 + q[0], 260 - q[1], q[2]];
};

export default defineWord({
  name: 'Gimbal lock',
  summary: 'Two turning axes become one',
  meaning:
    'Rotation stored as three angles goes wrong when the middle one reaches 90 degrees: the first and last then turn the same way, so one direction of turning is lost and things flip or spin oddly.',
  ask: 'Fix the gimbal lock: store and blend rotations as quaternions instead of three angles, and limit looking up or down to just under 90 degrees. The "with" picture shows the problem.',
  right: ['After the fix, it can turn freely from any position', 'Turning takes the shortest smooth way'],
  wrong: ['Two rings lying in the same plane', 'Sudden spinning when looking straight up'],
  searches:
    'rotation breaks at 90 degrees euler angles quaternion flips looking straight up camera spins wildly airplane gyroscope axis',
  confusedWith: ['aim-offset', 'smoothing', 'orbit-camera'],
  order: 120,
  picture: {
    kind: 'motion',
    background: '#17223b',
    loop: 4,
    still: 0.6,
    frames: [0.2, 0.9, 1.6, 2.4, 3.3],
    draw({ c }, time, on) {
      const [yaw, pitch, roll] = [Math.sin((time / 4) * Math.PI * 2) * 0.5, on ? Math.PI / 2 : 0.35, 0.3];
      const place = {
        outer: (p: Solid) => seenFrom(turned(p, 1, yaw)),
        middle: (p: Solid) => seenFrom(turned(turned(p, 0, pitch), 1, yaw)),
        inner: (p: Solid) => seenFrom(turned(turned(turned(p, 2, roll), 0, pitch), 1, yaw)),
      };
      const pieces: { depth: number; draw: () => void }[] = [];
      /** A ring around one axis, cut into pieces so near ones cover far ones. */
      const loop = (
        radius: number,
        axis: number,
        at: (p: Solid) => [number, number, number],
        color: string,
      ) => {
        const point = (i: number) => {
          const p: Solid = [0, 0, 0];
          p[(axis + 1) % 3] = Math.cos((i / 48) * Math.PI * 2) * radius;
          p[(axis + 2) % 3] = Math.sin((i / 48) * Math.PI * 2) * radius;
          return at(p);
        };
        for (let i = 0; i < 48; i++) {
          const [a, b] = [point(i), point(i + 1)];
          pieces.push({
            depth: a[2],
            draw: () => {
              c.globalAlpha = a[2] < 0 ? 0.55 : 1;
              line(
                c,
                [
                  [a[0], a[1]],
                  [b[0], b[1]],
                ],
                17,
                color,
              );
              c.globalAlpha = 1;
            },
          });
        }
      };
      loop(238, 1, place.outer, '#3f9dff');
      loop(200, 0, place.middle, '#4fd67a');
      loop(162, 2, place.inner, '#ff5a4a');
      const plane = (points: Solid[], color: string) => {
        const flat = points.map(place.inner);
        pieces.push({
          depth: flat.reduce((sum, p) => sum + p[2], 0) / flat.length,
          draw: () =>
            shape(
              c,
              flat.map(([x, y]) => [x, y]),
              color,
            ),
        });
      };
      plane(
        [
          [0, 0, 105],
          [22, 0, 20],
          [22, 0, -70],
          [-22, 0, -70],
          [-22, 0, 20],
        ],
        '#fff3d0',
      );
      plane(
        [
          [0, 2, 35],
          [98, 2, -22],
          [98, 2, -44],
          [0, 2, -20],
          [-98, 2, -44],
          [-98, 2, -22],
        ],
        '#ffc93c',
      );
      plane(
        [
          [0, 0, -40],
          [0, 46, -78],
          [0, 0, -72],
        ],
        '#e09a1c',
      );
      for (const { draw } of pieces.sort((a, b) => a.depth - b.depth)) draw();
    },
  },
});
