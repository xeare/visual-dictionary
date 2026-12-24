import type * as THREE from 'three';
import { defineWord } from '../../dictionary/word';
import type { PropKit } from '../../pictures/picture';

/** Middle-to-middle distance between two studs, and the height of one brick. */
const pitch = 0.15;
const tall = 0.165;
const layers = 14;

const plastic = {
  blue: 0x0b57c4,
  yellow: 0xffc400,
  brown: 0x7a3412,
  darkBrown: 0x3d1a0b,
  skin: 0xf2b173,
  black: 0x101014,
  gray: 0xb9c1c8,
  red: 0xc9150f,
  green: 0x1f8f35,
  orange: 0xf06a10,
  white: 0xf4f2ea,
};
type Plastic = keyof typeof plastic;

/** The fighter, one brick at a time: which plastic fills a spot, if any. The front is at high z. */
function fighterAt(x: number, layer: number, z: number): Plastic | null {
  const out = Math.hypot(x, z);
  if (x >= 4 && x <= 5 && z === 2) {
    if (layer === 4) return x === 4 ? 'skin' : null;
    if (layer === 5 && x === 4) return 'darkBrown';
  }
  if (x === 4 && z === 2 && layer > 5 && layer < 12) return 'gray';
  if (layer === 5 && z === 2 && x >= 3 && x <= 5) return 'darkBrown';
  if (layer === 4 && z >= 1 && z <= 2 && x === 3) return 'blue';
  if (layer < 2) return Math.abs(x) >= 1 && Math.abs(x) <= 2 && Math.abs(z) < 1.5 ? 'darkBrown' : null;
  if (layer < 6) return out < 3.6 - (layer - 2) * 0.45 ? 'blue' : null;
  if (layer === 6) return out < 2.6 || (x < -1 && x > -6 && z === 0) ? 'yellow' : null;
  if (layer < 9) {
    if (layer === 8 && z === 3 && (x === -1 || x === 1)) return 'black';
    return out < 3.3 ? 'skin' : null;
  }
  if (layer === 9) return out < 3.8 ? 'darkBrown' : null;
  if (layer < 12) return out < 3.5 - (layer - 10) * 0.9 ? 'brown' : null;
  return x === 0 && z === 0 && layer === 12 ? 'darkBrown' : null;
}

/** A tree and a low wall behind the fighter. */
function sceneryAt(x: number, layer: number, z: number): Plastic | null {
  const [tx, tz] = [x + 10, z + 5];
  if (layer < 5) {
    if (Math.abs(tx) < 1.5 && Math.abs(tz) < 1.5) return 'brown';
  } else if (Math.hypot(tx, tz, (layer - 8) * 1.3) < 5) return (x + layer) % 3 ? 'orange' : 'red';
  if (z <= -5 && z >= -6 && x > 4 && x < 15 && layer < 5 + (x % 4 < 2 ? 1 : 0))
    return layer === 2 ? 'white' : 'red';
  return null;
}

function bricks({ THREE }: PropKit) {
  const made = new THREE.Group();
  const boxes = new Map<Plastic, THREE.Matrix4[]>();
  const studs = new Map<Plastic, THREE.Matrix4[]>();
  const put = (into: typeof boxes, color: Plastic, matrix: THREE.Matrix4) =>
    into.set(color, [...(into.get(color) ?? []), matrix]);

  const build = (at: typeof fighterAt, reach: number) => {
    for (let layer = 0; layer < layers; layer++)
      for (let z = -reach; z <= reach; z++)
        for (let x = -reach; x <= reach;) {
          const color = at(x, layer, z);
          if (!color) {
            x++;
            continue;
          }
          // Bricks are one to three studs long, and joints never line up between layers
          const longest = 1 + ((((x + layer * 2 + z) % 3) + 3) % 3);
          let length = 1;
          while (length < longest && at(x + length, layer, z) === color) length++;
          put(
            boxes,
            color,
            new THREE.Matrix4()
              .makeTranslation((x + (length - 1) / 2) * pitch, (layer + 0.5) * tall, z * pitch)
              .scale(new THREE.Vector3(length * pitch - 0.007, tall - 0.007, pitch - 0.007)),
          );
          for (let i = x; i < x + length; i++)
            if (!at(i, layer + 1, z))
              put(
                studs,
                color,
                new THREE.Matrix4().makeTranslation(i * pitch, (layer + 1) * tall + 0.012, z * pitch),
              );
          x += length;
        }
  };
  build(fighterAt, 8);
  build(sceneryAt, 16);
  for (let x = -26; x <= 26; x++)
    for (let z = -18; z <= 14; z++)
      put(studs, 'green', new THREE.Matrix4().makeTranslation(x * pitch, 0.012, z * pitch));

  const material = (color: Plastic) =>
    new THREE.MeshStandardMaterial({ color: plastic[color], roughness: 0.22 });
  const place = (geometry: THREE.BufferGeometry, from: typeof boxes) => {
    for (const [color, matrices] of from) {
      const mesh = new THREE.InstancedMesh(geometry, material(color), matrices.length);
      matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      made.add(mesh);
    }
  };
  place(new THREE.BoxGeometry(1, 1, 1), boxes);
  place(new THREE.CylinderGeometry(0.047, 0.047, 0.036, 14), studs);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(53 * pitch, 0.06, 33 * pitch), material('green'));
  plate.position.set(0, -0.012, -2 * pitch);
  plate.receiveShadow = true;
  made.add(plate);
  return made;
}

export default defineWord({
  name: 'Toy bricks',
  summary: 'Built from studded plastic bricks',
  meaning:
    'Everything is built from shiny plastic toy bricks that click together. You see the round studs on top, the thin gaps between bricks, and only a few bright plastic colors.',
  ask: 'Build it from toy bricks: interlocking glossy plastic blocks on one stud grid, round studs on every open top, thin seams between bricks, staggered joints and a few solid colors. No plain cubes.',
  right: [
    'Round studs on every top that is not covered',
    'Thin seams between bricks of different lengths',
    'Shiny plastic in a few bright colors',
  ],
  wrong: [
    'Plain cubes without studs or seams (that is voxel)',
    'Studs painted on instead of sticking out',
    'Dull, rough surfaces that do not look like plastic',
  ],
  searches:
    'lego legos building blocks plastic studs duplo brick built toy construction minifigure shiny toys kids interlocking',
  confusedWith: ['voxel', 'miniature-look', 'claymation', 'modular-pieces'],
  order: 41,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: { sunFrom: [-4.2, 6.2, 5.2] },
    look: { props: bricks, hide: ['fighter', 'stump', 'nearTree'], cardSky: [0x2d8fe0, 0xbfe6ff] },
    camera: { from: [2.6, 4, 7.4], at: [0, 1.02, 0], height: 2.6, width: 3.1 },
  },
});
