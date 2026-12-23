import { defineWord } from '../../dictionary/word';

// A race track seen from the front: two straights joined by two half circles
const [middleX, middleY, straight, radius] = [380, 330, 140, 160];
const lap = 4 * straight + 2 * Math.PI * radius;
const [loop, size, maxTilt] = [3.2, 118, 0.6];

/** Where a point on the ground lands in the picture: [x, y, how large things look there]. */
function onGround(across: number, near: number): [x: number, y: number, scale: number] {
  const scale = 1 + near * 0.0013;
  return [middleX + across * scale, middleY + near * 0.62 * scale, scale];
}

/** A point on the track after some distance, optionally off the middle line, with its heading and inward lean. */
function onTrack(travelled: number, off = 0) {
  const d = ((travelled % lap) + lap) % lap;
  const bend = Math.PI * radius;
  const reach = radius + off;
  const turn = (side: 1 | -1, along: number) => {
    const angle = side * (Math.PI / 2 - along / radius);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    return {
      across: side * (straight + reach * cos),
      near: reach * sin,
      heading: [side * sin, -side * cos] as const,
      tilt: -side * maxTilt * Math.max(0, cos) ** 0.7,
    };
  };
  if (d < 2 * straight) return { across: d - straight, near: reach, heading: [1, 0] as const, tilt: 0 };
  if (d < 2 * straight + bend) return turn(1, d - 2 * straight);
  if (d < 4 * straight + bend) {
    return { across: 3 * straight + bend - d, near: -reach, heading: [-1, 0] as const, tilt: 0 };
  }
  return turn(-1, d - 4 * straight - bend);
}

export default defineWord({
  name: 'Banking',
  summary: 'Leans inward into turns',
  meaning:
    'Runners, bikes, cars and planes tilt toward the inside of a curve while they turn, and stand upright again on the straight. Without it, turning looks stiff and weightless, like a board-game piece sliding around on rails.',
  ask: 'Add banking: while turning, tilt the body 15 to 30 degrees sideways toward the inside of the curve, more for sharper and faster turns, and level out on straights instead of staying stiffly upright.',
  right: [
    'Tilts smoothly toward the inside of every curve',
    'Angle grows with sharper turns and returns upright on the straight',
  ],
  wrong: [
    'Sliding around corners stiffly upright like a chess piece',
    'Leaning the wrong way, outward instead of into the turn',
    'Tipping forward to speed up and backward to brake (that is lean)',
  ],
  searches:
    'bank lean leaning tilt tilting roll carves carving turn turns corner cornering strafe pivot weight inertia centrifugal stiff upright rails bike motorcycle ship airplane racing rigid robotic',
  confusedWith: ['anticipation', 'overshoot', 'follow-through', 'secondary-action', 'weight-shift', 'lean'],
  order: 50,
  picture: {
    kind: 'motion',
    background: '#376626',
    loop,
    still: 2.72,
    frames: [0.3, 0.78, 1.1, 1.9, 2.7],
    draw({ c, block }, time, on) {
      const edge = (off: number) => {
        for (let i = 0; i <= 120; i++) {
          const { across, near } = onTrack((i / 120) * lap * 0.99999, off);
          const [x, y] = onGround(across, near);
          if (i) c.lineTo(x, y);
          else c.moveTo(x, y);
        }
        c.closePath();
      };

      // The road, the same in both versions
      c.fillStyle = '#1f3d16';
      c.beginPath();
      edge(46);
      edge(-46);
      c.fill('evenodd');
      c.strokeStyle = '#ffffff70';
      c.lineWidth = 4;
      for (const off of [46, -46]) {
        c.beginPath();
        edge(off);
        c.stroke();
      }

      // Arrowheads on the road for the way round
      c.strokeStyle = '#ffffffb0';
      c.lineWidth = 7;
      c.lineCap = c.lineJoin = 'round';
      for (const [across, near, way] of [
        [-60, radius, 1],
        [60, radius, 1],
        [-60, -radius, -1],
        [60, -radius, -1],
      ] as const) {
        c.beginPath();
        for (const [back, side] of [
          [-16, -20],
          [6, 0],
          [-16, 20],
        ] as const) {
          const [x, y] = onGround(across + back * way, near + side);
          c.lineTo(x, y);
        }
        c.stroke();
      }

      const placeAt = (moment: number) => {
        const { across, near, heading, tilt } = onTrack((moment / loop) * lap);
        const [x, y, scale] = onGround(across, near);
        return { x, y, scale, heading, tilt: on ? tilt : 0, turning: Math.abs(tilt) / maxTilt };
      };

      const drawRunner = (moment: number, alpha = 1) => {
        const { x, y, scale, heading, tilt } = placeAt(moment);
        const wide = size * scale;
        c.save();
        c.fillStyle = `rgba(0,0,0,${0.35 * alpha})`;
        c.beginPath();
        c.ellipse(x, y, wide * 0.55, wide * 0.17, 0, 0, 7);
        c.fill();
        c.translate(x, y - Math.sin(Math.abs(tilt)) * wide * 0.3);
        c.rotate(tilt);
        block(0, 0, { size: wide, alpha, eyes: false });
        // The eyes look where it is going, and are hidden when it runs away from us
        if (alpha === 1 && heading[1] > -0.4) {
          c.fillStyle = '#17130f';
          for (const side of [-0.12, 0.12]) {
            c.beginPath();
            c.ellipse(wide * (heading[0] * 0.2 + side), -wide * 0.62, 6.5 * scale, 10 * scale, 0, 0, 7);
            c.fill();
          }
        }
        c.restore();
      };

      for (const [ago, alpha] of [
        [0.66, 0.16],
        [0.44, 0.22],
        [0.22, 0.3],
      ] as const) {
        drawRunner(time - ago, alpha);
      }
      drawRunner(time);

      // Upright line, and the angle between it and the tilted body
      const { x, y, scale, tilt, turning } = placeAt(time);
      c.globalAlpha = Math.min(1, turning * 1.6);
      const reach = size * scale * 1.75;
      const ray = (angle: number, long: number) => {
        c.beginPath();
        c.moveTo(x + Math.sin(angle) * size * scale * 1.12, y - Math.cos(angle) * size * scale * 1.12);
        c.lineTo(x + Math.sin(angle) * long, y - Math.cos(angle) * long);
        c.stroke();
      };
      c.strokeStyle = '#ffffffc0';
      c.lineWidth = 5;
      c.setLineDash([10, 10]);
      ray(0, reach * 1.12);
      if (Math.abs(tilt) > 0.12) {
        ray(tilt, reach * 1.12);
        c.setLineDash([]);
        const side = Math.sign(tilt);
        const tip = tilt - side * 0.02;
        const neck = tilt - side * 0.13;
        c.strokeStyle = c.fillStyle = '#ffffff';
        c.lineWidth = 8;
        c.beginPath();
        c.arc(x, y, reach, -Math.PI / 2, neck - Math.PI / 2, side < 0);
        c.stroke();
        c.beginPath();
        c.moveTo(x + Math.sin(tip) * reach, y - Math.cos(tip) * reach);
        for (const out of [-15, 15]) {
          c.lineTo(x + Math.sin(neck) * (reach + out), y - Math.cos(neck) * (reach + out));
        }
        c.fill();
      }
      c.setLineDash([]);
      c.globalAlpha = 1;
    },
  },
});
