import type * as THREE from 'three';
import { defineWord } from '../../dictionary/word';
import type { PropKit, Vec3 } from '../../pictures/picture';

function toBarycentric(source: THREE.BufferGeometry, Three: PropKit['THREE']) {
  const geometry = source.index ? source.toNonIndexed() : source.clone();
  const count = geometry.attributes.position!.count;
  const bary = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 3) {
    bary[i * 3] = 1;
    bary[(i + 1) * 3 + 1] = 1;
    bary[(i + 2) * 3 + 2] = 1;
  }
  geometry.setAttribute('barycentric', new Three.BufferAttribute(bary, 3));
  return geometry;
}

function wireMaterial(
  Three: PropKit['THREE'],
  {
    color,
    width,
    opacity,
    side,
    fadeRadius = 0,
  }: {
    color: [number, number, number];
    width: number;
    opacity: number;
    side: THREE.Side;
    fadeRadius?: number;
  },
) {
  return new Three.ShaderMaterial({
    side,
    transparent: true,
    depthWrite: false,
    uniforms: {
      lineColor: { value: new Three.Vector3(...color) },
      lineWidth: { value: width },
      opacity: { value: opacity },
      fadeRadius: { value: fadeRadius },
    },
    vertexShader: /* glsl */ `
      attribute vec3 barycentric;
      varying vec3 vBary;
      varying vec3 vWorldPos;
      void main() {
        vBary = barycentric;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vBary;
      varying vec3 vWorldPos;
      uniform vec3 lineColor;
      uniform float lineWidth;
      uniform float opacity;
      uniform float fadeRadius;
      void main() {
        vec3 d = max(fwidth(vBary), vec3(1e-5));
        vec3 a = smoothstep(d * (lineWidth * 0.55), d * (lineWidth * 1.15), vBary);
        float edge = 1.0 - min(min(a.x, a.y), a.z);
        if (edge < 0.02) discard;
        float distFade = fadeRadius > 0.0
          ? 1.0 - smoothstep(fadeRadius * 0.35, fadeRadius, length(vWorldPos.xz))
          : 1.0;
        float alpha = edge * opacity * distFade;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(lineColor, alpha);
      }`,
  });
}

function lumpyBall(Three: PropKit['THREE'], radius: number, across: number, amount: number, seed = 0) {
  const geometry = new Three.SphereGeometry(radius, across, Math.round(across * 0.75));
  const position = geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const wave = Math.sin((x * 5) / radius + y * 3 + seed) + Math.sin((z * 5) / radius - y * 4 + seed * 2);
    const push = 1 + amount * wave * 0.5;
    position.setXYZ(i, x * push, y * push, z * push);
  }
  geometry.computeVertexNormals();
  return geometry;
}

interface Placement {
  at?: Vec3;
  scale?: Vec3;
  turn?: Vec3;
  castsShadow?: boolean;
}

/** Builds the exact same fighter, stump, near tree and ground either solid-shaded or as a hollow wireframe mesh. */
function buildScene({ THREE: Three, colors }: PropKit, wireframe: boolean) {
  const root = new Three.Group();

  const frontWire = wireMaterial(Three, {
    color: [0.09, 0.94, 0.86],
    width: 1.45,
    opacity: 0.98,
    side: Three.FrontSide,
  });
  const backWire = wireMaterial(Three, {
    color: [0.014, 0.22, 0.32],
    width: 0.95,
    opacity: 0.38,
    side: Three.BackSide,
  });
  const floorWire = wireMaterial(Three, {
    color: [0.015, 0.24, 0.34],
    width: 1.0,
    opacity: 0.58,
    side: Three.DoubleSide,
    fadeRadius: 6.2,
  });
  const floorSolid = new Three.MeshStandardMaterial({ color: 0x0b1526, roughness: 0.94 });

  const solidMaterials = new Map<string, THREE.MeshStandardMaterial>();
  const solidFor = (name: string) => {
    let material = solidMaterials.get(name);
    if (!material) {
      material = new Three.MeshStandardMaterial({
        color: colors[name] ?? 0xffffff,
        roughness: name === 'steel' ? 0.3 : 0.68,
      });
      solidMaterials.set(name, material);
    }
    return material;
  };

  function group(parent: THREE.Object3D, ...at: Vec3 | []) {
    const made = new Three.Group();
    made.position.set(at[0] ?? 0, at[1] ?? 0, at[2] ?? 0);
    parent.add(made);
    return made;
  }

  function add(parent: THREE.Object3D, geometry: THREE.BufferGeometry, color: string, place: Placement = {}) {
    const { at = [0, 0, 0], scale = [1, 1, 1], turn = [0, 0, 0], castsShadow = true } = place;
    if (!wireframe) {
      const mesh = new Three.Mesh(geometry, solidFor(color));
      mesh.position.set(...at);
      mesh.scale.set(...scale);
      mesh.rotation.set(...turn);
      mesh.castShadow = castsShadow;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return;
    }
    const baryGeo = toBarycentric(geometry, Three);
    const holder = new Three.Group();
    holder.position.set(...at);
    holder.scale.set(...scale);
    holder.rotation.set(...turn);
    const back = new Three.Mesh(baryGeo, backWire);
    back.renderOrder = 1;
    const front = new Three.Mesh(baryGeo, frontWire);
    front.renderOrder = 2;
    holder.add(back, front);
    parent.add(holder);
  }

  const ball = (radius: number, across = 11, down = 8) => new Three.SphereGeometry(radius, across, down);
  const post = (top: number, bottom: number, height: number, sides = 10) =>
    new Three.CylinderGeometry(top, bottom, height, sides);
  const box = (x: number, y: number, z: number) => new Three.BoxGeometry(x, y, z);

  // Ground plane under the scene
  {
    const plane = new Three.PlaneGeometry(14, 14, 14, 14).rotateX(-Math.PI / 2);
    if (!wireframe) {
      const floor = new Three.Mesh(plane, floorSolid);
      floor.position.set(0, 0.025, 0);
      floor.receiveShadow = true;
      root.add(floor);
    } else {
      const floor = new Three.Mesh(toBarycentric(plane, Three), floorWire);
      floor.position.set(0, 0.025, 0);
      floor.renderOrder = 0;
      root.add(floor);
    }
  }

  // Near tree
  {
    const tree = group(root, -2.5, 0, -1.9);
    add(tree, post(0.15, 0.29, 1.8, 8), 'trunk', { at: [0, 0.88, 0] });
    add(tree, post(0.05, 0.09, 0.8, 6), 'trunk', { at: [0.3, 1.55, 0.1], turn: [0, 0, -0.8] });
    const clumps: [number, number, number, number, string][] = [
      [0, 2.45, 0, 1, 'leaf'],
      [0.75, 1.98, 0.25, 0.68, 'leaf2'],
      [-0.7, 2.08, 0.15, 0.66, 'leaf2'],
      [0.22, 3.12, -0.1, 0.62, 'leaf'],
      [-0.3, 1.75, 0.5, 0.44, 'leaf2'],
    ];
    clumps.forEach(([cx, cy, cz, r, leaf], i) =>
      add(tree, lumpyBall(Three, r, 9, 0.13, i - 2.5), leaf, { at: [cx, cy, cz] }),
    );
  }

  // Stump
  {
    const stump = group(root, 1.42, 0, 0.1);
    add(stump, post(0.27, 0.32, 0.52, 10), 'wood', { at: [0, 0.26, 0] });
    add(stump, post(0.2, 0.2, 0.02, 10), 'ring', { at: [0, 0.53, 0] });
  }

  // Fighter, posed identically to idle(0.5) in world.ts
  const time = 0.5;
  const lean = Math.sin(time * 1.7 + 0.6) * 0.02;
  const breath = 1 + Math.sin(time * 1.7) * 0.012;
  const fighter = group(root, -0.12, 0, 0.1);
  fighter.rotation.y = Math.sin(time * 0.55) * 0.2;
  const body = group(fighter);
  body.scale.set(1 / Math.sqrt(breath), breath, 1 / Math.sqrt(breath));
  add(body, post(0.085, 0.1, 0.34, 8), 'boot', { at: [-0.1, 0.17, -0.13] });
  add(body, post(0.085, 0.1, 0.34, 8), 'boot', { at: [0.12, 0.17, 0.13] });

  const torso = group(body, 0, 0.3, 0);
  torso.rotation.z = lean;
  add(torso, post(0.19, 0.4, 0.68, 9), 'coat', { at: [0, 0.32, 0] });

  const head = group(torso, 0, 0.95, 0);
  head.rotation.z = -lean * 0.6;
  add(head, ball(0.38, 9, 6), 'skin');
  add(head, new Three.SphereGeometry(0.45, 9, 4, 0, Math.PI * 2, 0, Math.PI * 0.47), 'cap', {
    at: [0, 0.06, 0],
    scale: [1, 0.92, 1],
  });
  add(head, post(0.455, 0.43, 0.09, 9), 'capBand', { at: [0, 0.08, 0] });
  add(head, post(0.03, 0.055, 0.2, 6), 'capBand', { at: [-0.03, 0.54, 0], turn: [0, 0, 0.25] });
  for (const a of [0.35, 1.02]) {
    add(head, ball(0.062, 6, 4), 'ink', {
      at: [Math.cos(a) * 0.355, -0.06, Math.sin(a) * 0.355],
      scale: [1, 1.45, 1],
    });
  }

  add(torso, new Three.TorusGeometry(0.225, 0.085, 5, 12), 'scarf', {
    at: [0, 0.62, 0],
    turn: [Math.PI / 2, 0, 0],
  });
  for (let i = 0, link = group(torso, -0.2, 0.62, 0.12); i < 5; i++, link = group(link, -0.195, 0, 0)) {
    link.rotation.z = (i ? 0.06 : 0.72) + Math.sin(time * 2.4 - i * 0.8) * 0.13;
    add(link, box(0.21, 0.17 - 0.012 * i, 0.055), 'scarf', { at: [-0.1, 0, 0] });
  }

  const swordArm = group(torso, 0.08, 0.5, 0.27);
  swordArm.rotation.z = 0.62 - Math.sin(time * 1.7) * 0.05 - lean;
  add(swordArm, post(0.062, 0.075, 0.36, 8), 'coat', { at: [0.17, 0, 0], turn: [0, 0, Math.PI / 2] });
  add(swordArm, ball(0.09, 8, 6), 'skin', { at: [0.38, 0, 0] });
  add(swordArm, box(0.06, 0.3, 0.09), 'capBand', { at: [0.47, 0, 0] });
  add(swordArm, box(0.74, 0.095, 0.035), 'steel', { at: [0.86, 0, 0] });
  add(swordArm, new Three.ConeGeometry(0.067, 0.15, 4), 'steel', {
    at: [1.3, 0, 0],
    turn: [Math.PI / 4, 0, -Math.PI / 2],
    scale: [1, 1, 0.55],
  });

  const otherArm = group(torso, -0.02, 0.5, -0.27);
  otherArm.rotation.z = -0.155;
  add(otherArm, post(0.06, 0.072, 0.38, 8), 'coat', { at: [0.05, -0.17, 0], turn: [0, 0, 0.3] });

  return root;
}

const solidProps = (kit: PropKit) => buildScene(kit, false);
const wireProps = (kit: PropKit) => buildScene(kit, true);

export default defineWord({
  name: 'Wireframe',
  summary: 'Hollow mesh of triangle edges',
  meaning:
    'Every 3D shape is drawn only as the thin lines connecting its corners, with no solid fill or shading. You can see straight through the hollow mesh to the triangles on the far side.',
  ask: 'Render it in wireframe: draw every triangle edge as crisp 1 to 2 pixel lines with hollow transparent faces so back edges show dimly through, with no solid fill and no shading.',
  right: [
    'Every internal triangle edge is drawn, not just outer outlines',
    'Hollow faces that let back-side edges show through',
    'No solid fill or surface shading',
  ],
  wrong: [
    'Only outer silhouettes with empty interiors (that is line art)',
    'Solid filled triangles (that is flat shading)',
    'Opaque chunky surfaces (that is low poly)',
  ],
  searches:
    'wire frame mesh grid triangles polygons skeleton cage hollow vector tron hologram cad blueprint topology lines',
  confusedWith: [
    'line-art',
    'flat-shading',
    'low-poly',
    'blueprint',
    'synthwave',
    'vector-arcade',
    'vertex-colors',
  ],
  order: 82,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x060c18, 0x0b1628],
      fog: [4, 15],
      ground: 0,
      ambient: 1.05,
      ambientColor: 0xdceeff,
      sun: 3.4,
      sunColor: 0xfff3de,
      hide: ['fighter', 'stump', 'nearTree'],
    },
    opposite: { props: solidProps },
    look: { props: wireProps },
    camera: { from: [1.2, 2, 6.7], at: [0.15, 1.1, 0], height: 2.05, width: 2.4 },
  },
});
