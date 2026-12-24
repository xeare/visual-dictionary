import { defineWord } from '../../dictionary/word';

import type * as THREE from 'three';

export default defineWord({
  name: 'First person',
  summary: "You see through the character's eyes",
  meaning:
    "The camera sits where the character's eyes are. You see the world and your own hands or weapon, but never your own body from outside.",
  ask: "Use a first-person camera: view from eye height, only the hands and held item at the lower right, field of view about 80 to 90 degrees. Hide the character's own head.",
  right: ['Hands and weapon at the bottom edge', 'The horizon is at eye height'],
  wrong: ["The character's back in view (that is over the shoulder)", 'A weapon that pokes through walls'],
  searches:
    'fps view through eyes hands on screen doom minecraft pov immersive see own weapon camera inside head',
  confusedWith: ['over-the-shoulder', 'aim-down-sights', 'focal-length'],
  order: 12,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      hide: ['fighter'],
      props({ THREE, colors }) {
        const held = new THREE.Group();
        const part = (
          geometry: THREE.BufferGeometry,
          color: number,
          at: [number, number, number],
          turn: [number, number, number] = [0, 0, 0],
        ) => {
          const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.7 }));
          mesh.position.set(...at);
          mesh.rotation.set(...turn);
          held.add(mesh);
        };
        // The same sword as the fighter's, held up in front of the eyes
        part(new THREE.CylinderGeometry(0.07, 0.09, 0.6, 10), colors.coat!, [0, -0.36, 0.2], [0.9, 0, 0]);
        part(new THREE.SphereGeometry(0.1, 14, 10), colors.skin!, [0, -0.12, 0]);
        part(new THREE.BoxGeometry(0.3, 0.05, 0.08), colors.capBand!, [0, 0, 0]);
        part(new THREE.BoxGeometry(0.095, 0.72, 0.03), colors.steel!, [0, 0.38, 0]);
        part(new THREE.ConeGeometry(0.067, 0.15, 4), colors.steel!, [0, 0.81, 0]);
        held.position.set(1.12, 0.98, 0.42);
        held.scale.setScalar(0.72);
        held.rotation.set(0.0, -1.3, 0.3);
        return held;
      },
    },
    camera({ on }) {
      return on
        ? { from: [0, 1.5, 0.3], at: [5, 1.1, -2.2], height: 6.4, width: 7.4 }
        : { from: [-3.4, 2.5, 3.6], at: [1.2, 0.9, -0.7], height: 3.4, width: 4.2 };
    },
  },
});
