import type * as THREE from 'three';
import { defineWord } from '../../dictionary/word';
import type { PropKit } from '../../pictures/picture';

const paper = {
  coat: 0x3f78c9,
  skin: 0xf3c79a,
  cap: 0xa85a34,
  band: 0x6d3520,
  scarf: 0xffc23c,
  steel: 0xe4ebf0,
  boot: 0x5b4038,
};

/** The fighter on a desk mat: folded from card when `folded`, otherwise the same shapes smooth. */
const figure =
  (folded: boolean) =>
  ({ THREE }: PropKit) => {
    const made = new THREE.Group();
    const sides = folded ? 6 : 40;

    const grain = document.createElement('canvas');
    grain.width = grain.height = 256;
    const g = grain.getContext('2d')!;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5000; i++) {
      const at = (n: number) => Math.abs(Math.sin(i * n) * 43758.5) % 1;
      g.fillStyle = `rgba(90, 70, 50, ${0.05 + at(3.7) * 0.13})`;
      g.fillRect(at(12.9) * 256, at(78.2) * 256, 1 + at(5.1) * 6, 1);
    }
    const grained = new THREE.CanvasTexture(grain);
    grained.colorSpace = THREE.SRGBColorSpace;

    const material = (color: number) =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: folded ? 1 : 0.55,
        flatShading: folded,
        side: THREE.DoubleSide,
        map: folded ? grained : null,
      });
    const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, side: THREE.DoubleSide });
    const crease = new THREE.MeshBasicMaterial({ color: 0xfffaf0 });

    /** A piece of card. Every fold is worn white, the way ink cracks along a crease. */
    const piece = (geometry: THREE.BufferGeometry, color: number, parent: THREE.Object3D = made) => {
      const mesh = new THREE.Mesh(geometry, material(color));
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
      if (folded) {
        const ends = new THREE.EdgesGeometry(geometry, 12).attributes.position!;
        for (let i = 0; i < ends.count; i += 2) {
          const [a, b] = [i, i + 1].map((k) => new THREE.Vector3().fromBufferAttribute(ends, k)) as [
            THREE.Vector3,
            THREE.Vector3,
          ];
          const line = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, a.distanceTo(b), 4), crease);
          line.position.copy(a).add(b).multiplyScalar(0.5);
          line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
          mesh.add(line);
        }
      }
      return mesh;
    };
    /** A white glue flap, wide at the fold and narrow at its end. */
    const flap = (width: number, depth: number, parent: THREE.Object3D) => {
      const shape = new THREE.Shape([
        new THREE.Vector2(-width / 2, 0),
        new THREE.Vector2(width / 2, 0),
        new THREE.Vector2(width / 2 - depth * 0.6, depth),
        new THREE.Vector2(-width / 2 + depth * 0.6, depth),
      ]);
      const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), white);
      mesh.castShadow = true;
      parent.add(mesh);
      return mesh;
    };
    const tube = (top: number, bottom: number, height: number, turned = 0) =>
      new THREE.CylinderGeometry(top, bottom, height, sides, 1).rotateY(turned);

    const fighter = new THREE.Group();
    fighter.position.x = -0.1;
    fighter.position.y = 0.04;
    made.add(fighter);
    for (const [x, z] of [
      [-0.14, -0.1],
      [0.14, 0.1],
    ] as const)
      piece(new THREE.BoxGeometry(0.19, 0.34, 0.21), paper.boot, fighter).position.set(x, 0.17, z);
    piece(tube(0.19, 0.44, 0.7), paper.coat, fighter).position.y = 0.64;
    piece(tube(0.29, 0.27, 0.15), paper.scarf, fighter).position.y = 0.97;
    // A head like a folded lantern: narrow, wide, narrow
    piece(tube(0.41, 0.27, 0.2), paper.skin, fighter).position.y = 1.14;
    piece(tube(0.41, 0.41, 0.16), paper.skin, fighter).position.y = 1.32;
    piece(tube(0.49, 0.49, 0.1), paper.band, fighter).position.y = 1.44;
    piece(tube(0.3, 0.47, 0.24), paper.cap, fighter).position.y = 1.61;
    piece(tube(0.05, 0.3, 0.13), paper.cap, fighter).position.y = 1.795;
    piece(new THREE.BoxGeometry(0.07, 0.2, 0.07), paper.band, fighter).position.y = 1.94;
    for (const x of [-0.115, 0.115]) {
      const eye = new THREE.Mesh(
        new THREE.CircleGeometry(0.052, 24),
        new THREE.MeshBasicMaterial({ color: 0x1a1412 }),
      );
      eye.position.set(x, 1.27, folded ? 0.362 : 0.408);
      eye.scale.y = 1.4;
      fighter.add(eye);
    }
    const tail = piece(new THREE.BoxGeometry(0.62, 0.17, 0.02), paper.scarf, fighter);
    tail.position.set(-0.52, 0.8, 0.08);
    tail.rotation.z = 0.5;
    const arm = new THREE.Group();
    arm.position.set(0.2, 0.78, 0.2);
    arm.rotation.z = 0.6;
    fighter.add(arm);
    piece(new THREE.BoxGeometry(0.34, 0.14, 0.14), paper.coat, arm).position.x = 0.14;
    piece(new THREE.BoxGeometry(0.14, 0.15, 0.15), paper.skin, arm).position.x = 0.37;
    piece(new THREE.BoxGeometry(0.06, 0.32, 0.1), paper.band, arm).position.x = 0.47;
    const blade = new THREE.CylinderGeometry(0.075, 0.075, 0.62, folded ? 4 : 24).rotateZ(-Math.PI / 2);
    piece(blade.scale(1, 1, 0.5), paper.steel, arm).position.x = 0.81;
    const tip = new THREE.ConeGeometry(0.075, 0.17, folded ? 4 : 24).rotateZ(-Math.PI / 2);
    piece(tip.scale(1, 1, 0.5), paper.steel, arm).position.x = 1.205;

    if (folded) {
      // Glue flaps that did not quite tuck in
      const hem = flap(0.36, 0.1, fighter);
      hem.position.set(0, 0.29, 0.385);
      hem.rotation.x = 2.7;
      // The next piece, still flat: an unfolded box with flaps and fold lines
      const net = new THREE.Group();
      net.position.set(0.98, 0.05, 0.3);
      net.rotation.set(-Math.PI / 2, 0, 0.35);
      made.add(net);
      const size = 0.27;
      for (const [x, y] of [
        [0, 0],
        [0, 1],
        [0, -1],
        [0, 2],
        [1, 0],
        [-1, 0],
      ] as const) {
        const face = piece(new THREE.PlaneGeometry(size, size), paper.scarf, net);
        face.position.set(x * size, y * size, 0);
      }
      for (const [x, y, turn] of [
        [1.5, 0, -Math.PI / 2],
        [-1.5, 0, Math.PI / 2],
        [0, 2.5, 0],
        [0.5, -1, -Math.PI / 2],
        [-0.5, -1, Math.PI / 2],
      ] as const) {
        const edge = flap(size * 0.95, 0.08, net);
        edge.position.set(x * size, y * size, 0);
        edge.rotation.z = turn;
      }
    }

    // A cutting mat with its grid, on a table that hides the meadow
    const table = new THREE.Mesh(
      new THREE.BoxGeometry(40, 0.1, 40),
      new THREE.MeshStandardMaterial({ color: 0x1f6f63, roughness: 0.95 }),
    );
    table.position.y = -0.01;
    table.receiveShadow = true;
    made.add(table);
    const grid = new THREE.GridHelper(20, 80, 0x9fd8c8, 0x4b9a8b);
    grid.position.y = 0.043;
    made.add(grid);
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 30),
      new THREE.MeshStandardMaterial({ color: 0xe8c7b0, roughness: 1 }),
    );
    wall.position.z = -1.75;
    made.add(wall);
    return made;
  };

export default defineWord({
  name: 'Papercraft',
  summary: 'Folded from card, with visible creases',
  meaning:
    'Everything is a 3D model folded from printed card, like a paper model kit. Curves become flat faces, folds are worn white, and glue flaps show at the edges.',
  ask: 'Use a papercraft style: 3D shapes folded from flat matte card, curves turned into a few flat faces, thin white worn creases along each fold, glue tabs and paper grain. No gloss or smooth curves.',
  right: [
    'Pale worn lines along every fold',
    'White glue flaps peeking out at the edges',
    'Flat, matte faces with fine paper grain',
  ],
  wrong: [
    'Flat stacked sheets with no folded volume (that is paper cutout)',
    'Clean facets with no creases or grain (that is low poly)',
    'Shiny or perfectly round surfaces',
  ],
  searches:
    'paper craft folded paper model origami tearaway pepakura paper toy cardboard foldable crease glue tabs template net paper mario handmade card',
  confusedWith: [
    'paper-cutout',
    'low-poly',
    'flat-shading',
    'claymation',
    'crumpled-paper',
    'corrugated-cardboard',
  ],
  order: 31,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      hide: ['fighter', 'stump', 'nearTree'],
      sunFrom: [-3.4, 6, 5.4],
      sun: 2.7,
      ambient: 1.3,
      fog: [60, 90],
    },
    look: { props: figure(true) },
    opposite: { props: figure(false) },
    camera: { from: [1.9, 2.9, 6.7], at: [0.22, 0.95, 0], height: 2.4, width: 2.85 },
  },
});
