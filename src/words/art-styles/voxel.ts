import { defineWord } from '../../dictionary/word';
import type { PropKit } from '../../pictures/picture';

type Point = [number, number, number];

/** Rebuilds the fighter, the near tree and the stump from cubes, by asking each cube what it is inside of. */
function cubes({ THREE, colors }: PropKit) {
  const all = new THREE.Group();

  function fill(
    size: number,
    from: Point,
    to: Point,
    materialAt: (x: number, y: number, z: number) => string | undefined,
  ) {
    const count = from.map((start, axis) => Math.round((to[axis]! - start) / size)) as Point;
    const middle = (cell: Point) => cell.map((n, axis) => from[axis]! + (n + 0.5) * size) as Point;
    const filled = new Map<string, { cell: Point; material: string }>();
    for (let i = 0; i < count[0]; i++)
      for (let j = 0; j < count[1]; j++)
        for (let k = 0; k < count[2]; k++) {
          const material = materialAt(...middle([i, j, k]));
          if (material) filled.set(`${i},${j},${k}`, { cell: [i, j, k], material });
        }
    const sides: Point[] = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ];
    const visible = [...filled.values()].filter(({ cell }) =>
      sides.some((side) => !filled.has(cell.map((n, axis) => n + side[axis]!).join())),
    );
    const mesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(size * 0.95, size * 0.95, size * 0.95),
      new THREE.MeshStandardMaterial({ roughness: 0.7 }),
      visible.length,
    );
    const color = new THREE.Color();
    visible.forEach(({ cell, material }, n) => {
      mesh.setMatrixAt(n, new THREE.Matrix4().makeTranslation(...middle(cell)));
      const vary = Math.abs(Math.sin((cell[0] * 3 + cell[2]) * 127.1 + cell[1] * 311.7) * 43758.5) % 1;
      mesh.setColorAt(n, color.setHex(colors[material] ?? 0xff00ff).multiplyScalar(0.93 + vary * 0.14));
    });
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    all.add(mesh);
  }

  const near = (x: number, y: number, z: number, a: Point, b: Point, radius: number) => {
    const way = b.map((v, axis) => v - a[axis]!) as Point;
    const along =
      ((x - a[0]) * way[0] + (y - a[1]) * way[1] + (z - a[2]) * way[2]) /
      (way[0] ** 2 + way[1] ** 2 + way[2] ** 2);
    const t = Math.min(1, Math.max(0, along));
    return Math.hypot(x - a[0] - way[0] * t, y - a[1] - way[1] * t, z - a[2] - way[2] * t) < radius;
  };

  // The fighter
  fill(0.082, [-1, 0, -0.5], [1.5, 2, 0.75], (x, y, z) => {
    const [dx, dz] = [x + 0.12, z - 0.1];
    const out = Math.hypot(dx, dz);
    if (near(x, y, z, [0.42, 0.93, 0.42], [1.42, 1.55, 0.42], 0.082)) return 'steel';
    if (near(x, y, z, [0.28, 1.03, 0.42], [0.46, 0.78, 0.42], 0.07)) return 'capBand';
    if (near(x, y, z, [0, 0.76, 0.34], [0.36, 0.9, 0.42], 0.085)) return 'coat';
    if (out < 0.05 && y > 1.7 && y < 1.92) return 'capBand';
    if (y > 1.3 && (out / 0.47) ** 2 + ((y - 1.3) / 0.43) ** 2 < 1) return 'cap';
    if (y > 1.22 && y <= 1.32 && out < 0.47) return 'capBand';
    for (const a of [0.35, 1.02])
      if (Math.hypot(dx - Math.cos(a) * 0.36, dz - Math.sin(a) * 0.36) < 0.065 && y > 1.1 && y < 1.24)
        return 'ink';
    if (Math.hypot(dx, y - 1.22, dz) < 0.38) return 'skin';
    if (y > 0.83 && y < 0.99 && out < 0.31) return 'scarf';
    if (near(x, y, z, [-0.3, 0.9, 0.22], [-0.85, 0.36, 0.22], 0.1)) return 'scarf';
    if (y > 0.28 && y < 0.9 && out < 0.42 - 0.26 * (y - 0.28)) return 'coat';
    if (y < 0.3 && (Math.hypot(dx + 0.12, dz + 0.12) < 0.1 || Math.hypot(dx - 0.12, dz - 0.13) < 0.1))
      return 'boot';
    return undefined;
  });

  // The tree
  const leaves: [number, number, number, number, string][] = [
    [0, 2.45, 0, 1, 'leaf'],
    [0.75, 1.98, 0.25, 0.68, 'leaf2'],
    [-0.7, 2.08, 0.15, 0.66, 'leaf2'],
    [0.22, 3.12, -0.1, 0.6, 'leaf'],
  ];
  fill(0.16, [-4, 0, -3.3], [-0.9, 3.9, -0.5], (x, y, z) => {
    const [dx, dz] = [x + 2.5, z + 1.9];
    if (Math.hypot(dx, dz) < 0.24 && y < 1.7) return 'trunk';
    return leaves.find(([cx, cy, cz, r]) => Math.hypot(dx - cx, y - cy, dz - cz) < r)?.[4];
  });

  // The stump
  fill(0.1, [1.05, 0, -0.3], [1.85, 0.6, 0.5], (x, y, z) => {
    if (Math.hypot(x - 1.42, z - 0.1) >= 0.33 || y >= 0.55) return undefined;
    return y > 0.48 ? 'ring' : 'wood';
  });
  return all;
}

export default defineWord({
  name: 'Voxel',
  summary: 'Made of little cubes',
  meaning: 'The whole world is built from small 3D cubes, like a model made of sugar cubes.',
  ask: 'Make it voxel art: build everything from same-size 3D cubes, with real depth and shadows.',
  right: ['Real cubes with depth and shadow', 'All cubes the same size'],
  wrong: ['Flat squares (that is pixel art)', 'Smooth or slanted surfaces'],
  searches: 'cubes cube blocks blocky bricks minecraft 3d pixels lego chunky',
  confusedWith: ['pixel-art', 'low-poly', 'claymation', 'miniature-look', 'toy-bricks', 'basalt-columns'],
  order: 40,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: { props: cubes, hide: ['fighter', 'stump', 'nearTree'] },
    camera: { from: [1.9, 2.5, 7.2], at: [-0.2, 1.42, 0], height: 3.05, width: 4 },
  },
});
