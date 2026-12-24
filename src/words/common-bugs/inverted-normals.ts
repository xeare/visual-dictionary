import { defineWord } from '../../dictionary/word';
import type { PropKit } from '../../pictures/picture';

import type * as THREE from 'three';
/** A little shed. `inward` shows only the far side of every face, as when its faces point the wrong way. */
const shed =
  (inward: boolean) =>
  ({ THREE: three }: PropKit) => {
    const all = new three.Group();
    const add = (geometry: THREE.BufferGeometry, color: number, at: [number, number, number]) => {
      const mesh = new three.Mesh(
        geometry,
        new three.MeshStandardMaterial({
          color,
          roughness: 0.85,
          flatShading: true,
          side: inward ? three.BackSide : three.FrontSide,
        }),
      );
      mesh.position.set(...at);
      mesh.castShadow = true;
      all.add(mesh);
    };
    add(new three.BoxGeometry(1.7, 1.2, 1.4), 0xd8b98a, [0, 0.62, 0]);
    add(new three.CylinderGeometry(0.02, 1.36, 0.85, 4, 1).rotateY(Math.PI / 4), 0xc4453a, [0, 1.65, 0]);
    add(new three.BoxGeometry(0.44, 0.8, 0.1), 0x4a6fa5, [0.1, 0.42, 0.72]);
    add(new three.BoxGeometry(0.1, 0.36, 0.4), 0xffe08a, [0.87, 0.75, 0]);
    add(new three.BoxGeometry(0.26, 0.6, 0.26), 0x8a8f98, [-0.5, 1.75, -0.1]);
    all.position.set(1.9, 0, 0.1);
    all.rotation.y = -0.25;
    return all;
  };

export default defineWord({
  name: 'Inverted normals',
  summary: 'Outside vanishes, inside shows',
  meaning:
    'Every face of a model has a front. If the faces point inward, the near walls turn invisible, and you look straight through at the far walls from the inside.',
  ask: 'Fix the inverted normals: recalculate the normals so every face points outward, apply negative scales before export, and keep back faces hidden. The "with" picture shows the problem.',
  right: ['After the fix, the object looks solid from every side', 'Light falls on the side facing the lamp'],
  wrong: [
    'Near walls missing while far walls show',
    'A deliberate clean cut with thick edges (that is a cutaway)',
  ],
  searches:
    'model inside out see through faces backface culling flipped normals missing faces hollow invisible walls mesh dark import',
  confusedWith: ['cutaway', 'smooth-shading', 'normal-map'],
  order: 90,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: { hide: ['stump'] },
    look: { props: shed(true) },
    opposite: { props: shed(false) },
    camera: { from: [4.2, 2.7, 5.6], at: [1.25, 0.95, 0], height: 2.9, width: 3.5 },
  },
});
