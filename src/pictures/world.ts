import * as THREE from 'three';
import type { Look, Vec3 } from './picture';

export const colors = {
  grass: 0x86a95c,
  path: 0xd9bd86,
  leaf: 0xd2502c,
  leaf2: 0xe77f35,
  leaf3: 0xf0a83a,
  trunk: 0x5d4335,
  rock: 0x9193a3,
  iron: 0x2c3743,
  bulb: 0xffe08a,
  coat: 0x2f5597,
  skin: 0xf6d3a6,
  cap: 0x7b4829,
  capBand: 0x5a331d,
  scarf: 0xffbd2e,
  steel: 0xf3f8fb,
  boot: 0x3b2a25,
  wood: 0xc0905e,
  ring: 0xecd0a0,
  ink: 0x17130f,
  hill: 0x7fae86,
  hill2: 0x9cc3a0,
  cloud: 0xfffaf0,
  wall: 0xfff1dc,
  roof: 0xb8402c,
  red: 0xd8402f,
} as const;

type ColorName = keyof typeof colors;
type Surface = NonNullable<Look['surface']>;

const backdrop: ColorName[] = ['grass', 'path', 'hill', 'hill2', 'cloud'];
const matte: ColorName[] = ['grass', 'path', 'hill', 'hill2'];

export const scatter = (a: number, b: number) => {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5;
  return value - Math.floor(value);
};

// ---- materials ----------------------------------------------------------------------------

function createMaterials() {
  const ramp = new THREE.DataTexture(new Uint8Array([112, 112, 255]), 3, 1, THREE.RedFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  const black = new THREE.MeshBasicMaterial({ color: 0x120a14 });

  const byColor = {} as Record<ColorName, Record<Surface, THREE.Material>>;
  for (const [name, color] of Object.entries(colors) as [ColorName, number][]) {
    const lit = name === 'bulb' ? { emissive: 0xffc850, emissiveIntensity: 1.1 } : {};
    const shaded = (flatShading: boolean) =>
      matte.includes(name)
        ? new THREE.MeshLambertMaterial({ color, flatShading })
        : new THREE.MeshStandardMaterial({
            color,
            flatShading,
            roughness: name === 'steel' ? 0.3 : 0.68,
            ...lit,
          });
    const toon = new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...lit });
    byColor[name] = { smooth: shaded(false), faceted: shaded(true), toon, white, black };
  }

  const tinted = (name: ColorName) =>
    (['smooth', 'faceted', 'toon'] as const).map(
      (surface) => byColor[name][surface] as THREE.MeshStandardMaterial,
    );

  return {
    pick: (name: ColorName, surface: Surface) => byColor[name][surface],
    dimBackdrop(amount: number) {
      for (const name of backdrop)
        for (const m of tinted(name)) m.color.setHex(colors[name]).multiplyScalar(amount);
    },
    glow(name: ColorName, light?: [color: number, strength: number]) {
      for (const m of tinted(name)) {
        m.emissive.setHex(light?.[0] ?? 0);
        m.emissiveIntensity = light?.[1] ?? 0;
      }
    },
  };
}

const outlineMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { thickness: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute vec3 outward;
      uniform float thickness;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.);
        p.xyz += normalize(normalMatrix * outward) * thickness * (-p.z / 7.);
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: 'void main() { gl_FragColor = vec4(.009, .007, .005, 1.); }',
  });

const skyMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() } },
    vertexShader:
      'varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    // Alpha 0 marks the sky, which is how effects tell it from objects.
    fragmentShader: /* glsl */ `
      uniform vec3 top, horizon;
      varying vec3 way;
      void main() { gl_FragColor = vec4(mix(horizon, top, clamp(normalize(way).y * 2.1 + .08, 0., 1.)), 0.); }`,
  });

// ---- shapes -------------------------------------------------------------------------------

/** Averages normals across shared corners so an outline has no gaps at hard edges. */
function withOutward(geometry: THREE.BufferGeometry) {
  if (geometry.attributes.outward) return geometry;
  const { position, normal } = geometry.attributes as Record<string, THREE.BufferAttribute>;
  if (!position || !normal) return geometry;
  const sums = new Map<string, THREE.Vector3>();
  const keyAt = (i: number) =>
    [position.getX(i), position.getY(i), position.getZ(i)].map((v) => Math.round(v * 500)).join();
  for (let i = 0; i < position.count; i++) {
    const sum = sums.get(keyAt(i)) ?? new THREE.Vector3();
    sums.set(keyAt(i), sum.add(new THREE.Vector3().fromBufferAttribute(normal, i)));
  }
  const outward = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++)
    sums
      .get(keyAt(i))!
      .clone()
      .normalize()
      .toArray(outward, i * 3);
  geometry.setAttribute('outward', new THREE.BufferAttribute(outward, 3));
  return geometry;
}

/** The same shape from very few triangles, or null when it is already simple. */
function simplified(geometry: THREE.BufferGeometry) {
  if (geometry instanceof THREE.SphereGeometry && geometry.parameters.widthSegments > 9) {
    const p = geometry.parameters;
    const rows = p.thetaLength < 3 ? 2 : 4;
    return new THREE.SphereGeometry(
      p.radius * 1.05,
      6,
      rows,
      p.phiStart,
      p.phiLength,
      p.thetaStart,
      p.thetaLength,
    );
  }
  if (geometry instanceof THREE.CylinderGeometry && geometry.parameters.radialSegments > 7) {
    const p = geometry.parameters;
    return new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, 5);
  }
  if (geometry instanceof THREE.TorusGeometry) {
    return new THREE.TorusGeometry(geometry.parameters.radius, geometry.parameters.tube, 4, 7);
  }
  return null;
}

const ball = (radius: number, across = 14, down = 10) => new THREE.SphereGeometry(radius, across, down);
const post = (top: number, bottom: number, height: number, sides = 12) =>
  new THREE.CylinderGeometry(top, bottom, height, sides);
const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);

function lumpyBall(radius: number, across: number, amount: number, seed = 0) {
  const geometry = ball(radius, across, Math.round(across * 0.75));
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
  outlined?: boolean;
  castsShadow?: boolean;
}

// ---- the world ----------------------------------------------------------------------------

/** The fighter's scene: what is in it, how it is lit, and how a Look changes it. */
export function createWorld() {
  const scene = new THREE.Scene();
  const fog = new THREE.Fog(0, 10, 34);
  scene.fog = fog;
  const materials = createMaterials();
  const outline = outlineMaterial();
  const sky = skyMaterial();
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(250, 24, 16), sky));

  const parts: {
    mesh: THREE.Mesh;
    color: ColorName;
    full: THREE.BufferGeometry;
    simple: THREE.BufferGeometry;
  }[] = [];
  const outlines: THREE.Mesh[] = [];

  function group(parent: THREE.Object3D, ...at: Vec3 | []) {
    const made = new THREE.Group();
    made.position.set(at[0] ?? 0, at[1] ?? 0, at[2] ?? 0);
    parent.add(made);
    return made;
  }

  function add(
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    color: ColorName,
    place: Placement = {},
  ) {
    const {
      at = [0, 0, 0],
      scale = [1, 1, 1],
      turn = [0, 0, 0],
      outlined = true,
      castsShadow = true,
    } = place;
    const mesh = new THREE.Mesh(geometry, materials.pick(color, 'smooth'));
    mesh.position.set(...at);
    mesh.scale.set(...scale);
    mesh.rotation.set(...turn);
    mesh.castShadow = castsShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    parts.push({ mesh, color, full: geometry, simple: simplified(geometry) ?? geometry });
    if (outlined) {
      const shell = new THREE.Mesh(withOutward(geometry), outline);
      mesh.add(shell);
      outlines.push(shell);
    }
    return mesh;
  }

  // Lights
  const ambient = new THREE.HemisphereLight(0xe6f1ff, 0x9a8460, 1);
  const sun = new THREE.DirectionalLight(0xfff0d8, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 1024);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.035;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, bottom: -6, top: 6, far: 34 });
  const backWarm = new THREE.DirectionalLight(0xffe2b0, 0);
  backWarm.position.set(-3.6, 2.8, -4.6);
  const backCool = new THREE.DirectionalLight(0x9fd0ff, 0);
  backCool.position.set(4.4, 2.2, -3.6);
  scene.add(ambient, sun, backWarm, backCool);

  // Ground
  add(scene, new THREE.CircleGeometry(60, 48), 'grass', {
    turn: [-Math.PI / 2, 0, 0],
    outlined: false,
    castsShadow: false,
  });
  {
    const strip = new THREE.PlaneGeometry(108, 3.1, 432, 1).rotateX(-Math.PI / 2);
    const position = strip.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < position.count; i++) {
      const turn = (position.getX(i) * Math.PI * 2) / 36;
      position.setZ(i, position.getZ(i) + Math.sin(turn * 4) * 0.14 + Math.sin(turn * 9) * 0.07);
    }
    strip.computeVertexNormals();
    add(scene, strip, 'path', { at: [0, 0.012, 0.25], outlined: false, castsShadow: false });
  }

  // Trees, hills and clouds
  function tree(x: number, z: number, size: number, leaves: [ColorName, ColorName] = ['leaf', 'leaf2']) {
    const made = group(scene, x, 0, z);
    made.scale.setScalar(size);
    add(made, post(0.15, 0.29, 1.8, 9), 'trunk', { at: [0, 0.88, 0] });
    add(made, post(0.05, 0.09, 0.8, 6), 'trunk', {
      at: [0.3, 1.55, 0.1],
      turn: [0, 0, -0.8],
      outlined: false,
    });
    const clumps: [number, number, number, number, 0 | 1][] = [
      [0, 2.45, 0, 1, 0],
      [0.75, 1.98, 0.25, 0.68, 1],
      [-0.7, 2.08, 0.15, 0.66, 1],
      [0.22, 3.12, -0.1, 0.62, 0],
      [-0.3, 1.75, 0.5, 0.44, 1],
    ];
    clumps.forEach(([cx, cy, cz, r, leaf], i) =>
      add(made, lumpyBall(r, 11, 0.13, i + x), leaves[leaf], { at: [cx, cy, cz] }),
    );
    return made;
  }
  const nearTree = tree(-2.5, -1.9, 1);
  tree(-6.4, -3.4, 1.15, ['leaf2', 'leaf3']);
  tree(7.7, -3.2, 1.2);
  tree(-4.4, -7.4, 1.3, ['leaf3', 'leaf2']);
  tree(4.6, -8.4, 1.5);
  tree(11.5, -7.2, 1.4, ['leaf3', 'leaf2']);
  tree(-12.5, -7, 1.6);
  tree(16.5, -8, 1.5, ['leaf2', 'leaf3']);

  const hills: [number, number, number, ColorName][] = [
    [-15, -17, 7, 'hill'],
    [-5, -20, 8.5, 'hill2'],
    [5.5, -17, 6, 'hill'],
    [14, -20, 8, 'hill2'],
  ];
  hills.forEach(([x, z, r, color], i) =>
    add(scene, lumpyBall(r, 18, 0.05, i), color, {
      at: [x, -r * 0.52, z],
      scale: [1.5, 1, 1],
      castsShadow: false,
    }),
  );

  const clouds: [number, number, number, number][] = [
    [-10, 6.4, -15, 1.1],
    [-1.5, 7.6, -17, 1.4],
    [7.5, 6.2, -15, 1],
    [15, 7.3, -17, 1.3],
  ];
  const puffs: [number, number, number][] = [
    [0, 0, 0.8],
    [0.85, -0.15, 0.58],
    [-0.85, -0.12, 0.6],
    [0.25, 0.4, 0.55],
  ];
  clouds.forEach(([x, y, z, size], i) => {
    const made = group(scene, x, y, z);
    made.scale.setScalar(size);
    puffs.forEach(([px, py, r], j) =>
      add(made, lumpyBall(r, 10, 0.06, j + i), 'cloud', { at: [px, py, 0], castsShadow: false }),
    );
  });

  // Cottage, rocks, lamps, grass, mushrooms, stump
  {
    const cottage = group(scene, 4.6, 0, -4);
    add(cottage, box(2, 1.3, 1.5), 'wall', { at: [0, 0.65, 0] });
    add(cottage, new THREE.CylinderGeometry(0.02, 1.32, 1.05, 4, 1).rotateY(Math.PI / 4), 'roof', {
      at: [0, 1.8, 0],
      scale: [1.25, 1, 1],
    });
    add(cottage, box(0.36, 0.36, 0.05), 'bulb', { at: [0.5, 0.75, 0.77], castsShadow: false });
    add(cottage, box(0.42, 0.8, 0.06), 'trunk', { at: [-0.35, 0.4, 0.77] });
    add(cottage, box(0.24, 0.7, 0.24), 'rock', { at: [0.6, 2.02, -0.1] });
  }
  const rocks: [number, number, number][] = [
    [-1.6, 0.8, 0.46],
    [-1.02, 1.2, 0.22],
    [3.9, 1.15, 0.34],
    [8.6, -1.8, 0.5],
    [-7.5, 0.9, 0.4],
    [13.5, 1.1, 0.42],
  ];
  rocks.forEach(([x, z, r], i) =>
    add(scene, lumpyBall(r, 9, 0.16, i), 'rock', { at: [x, r * 0.42, z + 0.5], scale: [1.2, 0.8, 1] }),
  );
  for (const x of [2.75, 14.75, -9.25]) {
    const lamp = group(scene, x, 0, -1.75);
    add(lamp, post(0.05, 0.08, 2.5, 8), 'iron', { at: [0, 1.25, 0] });
    add(lamp, post(0.18, 0.22, 0.16, 8), 'iron', { at: [0, 0.08, 0] });
    add(lamp, ball(0.2, 10, 8), 'bulb', { at: [0, 2.66, 0], castsShadow: false });
    add(lamp, post(0.05, 0.3, 0.18, 8), 'iron', { at: [0, 2.9, 0] });
  }
  for (let i = 0; i < 26; i++) {
    const x = -17.5 + i * 1.4 + scatter(i, 2) * 0.8;
    const z = i % 3 ? 2.3 + scatter(i, 5) * 0.7 : -2 - scatter(i, 6) * 1.2;
    const spot = group(scene, x, 0, z);
    if (i % 4 === 1) {
      add(spot, post(0.045, 0.07, 0.2, 7), 'wall', { at: [0, 0.1, 0] });
      add(spot, new THREE.SphereGeometry(0.17, 10, 5, 0, Math.PI * 2, 0, 1.6), 'red', { at: [0, 0.17, 0] });
    } else {
      for (let j = 0; j < 4; j++) {
        add(spot, new THREE.ConeGeometry(0.045, 0.3 + scatter(i, j) * 0.22, 4), 'grass', {
          at: [(j - 1.5) * 0.1, 0.15, scatter(j, i) * 0.12],
          turn: [0, 0, (1.5 - j) * 0.22],
          outlined: false,
        });
      }
    }
  }
  const stump = group(scene, 1.42, 0, 0.1);
  add(stump, post(0.27, 0.32, 0.52, 11), 'wood', { at: [0, 0.26, 0] });
  add(stump, post(0.2, 0.2, 0.02, 11), 'ring', { at: [0, 0.53, 0], outlined: false });

  // The fighter
  const fighter = group(scene, -0.12, 0, 0.1);
  const body = group(fighter);
  add(body, post(0.085, 0.1, 0.34, 8), 'boot', { at: [-0.1, 0.17, -0.13] });
  add(body, post(0.085, 0.1, 0.34, 8), 'boot', { at: [0.12, 0.17, 0.13] });
  const torso = group(body, 0, 0.3, 0);
  add(torso, post(0.19, 0.4, 0.68, 9), 'coat', { at: [0, 0.32, 0] });
  const head = group(torso, 0, 0.95, 0);
  add(head, ball(0.38, 11, 8), 'skin');
  add(head, new THREE.SphereGeometry(0.45, 11, 5, 0, Math.PI * 2, 0, Math.PI * 0.47), 'cap', {
    at: [0, 0.06, 0],
    scale: [1, 0.92, 1],
  });
  add(head, post(0.455, 0.43, 0.09, 11), 'capBand', { at: [0, 0.08, 0] });
  add(head, post(0.03, 0.055, 0.2, 7), 'capBand', { at: [-0.03, 0.54, 0], turn: [0, 0, 0.25] });
  for (const a of [0.35, 1.02]) {
    add(head, ball(0.062, 9, 7), 'ink', {
      at: [Math.cos(a) * 0.355, -0.06, Math.sin(a) * 0.355],
      scale: [1, 1.45, 1],
      outlined: false,
    });
  }
  add(torso, new THREE.TorusGeometry(0.225, 0.085, 8, 16), 'scarf', {
    at: [0, 0.62, 0],
    turn: [Math.PI / 2, 0, 0],
  });
  const scarf: THREE.Group[] = [];
  for (let i = 0, link = group(torso, -0.2, 0.62, 0.12); i < 5; i++, link = group(link, -0.195, 0, 0)) {
    scarf.push(link);
    add(link, box(0.21, 0.17 - 0.012 * i, 0.055), 'scarf', { at: [-0.1, 0, 0] });
  }
  const swordArm = group(torso, 0.08, 0.5, 0.27);
  add(swordArm, post(0.062, 0.075, 0.36, 8), 'coat', { at: [0.17, 0, 0], turn: [0, 0, Math.PI / 2] });
  add(swordArm, ball(0.09, 9, 7), 'skin', { at: [0.38, 0, 0] });
  add(swordArm, box(0.06, 0.3, 0.09), 'capBand', { at: [0.47, 0, 0] });
  add(swordArm, box(0.74, 0.095, 0.035), 'steel', { at: [0.86, 0, 0] });
  add(swordArm, new THREE.ConeGeometry(0.067, 0.15, 4), 'steel', {
    at: [1.3, 0, 0],
    turn: [Math.PI / 4, 0, -Math.PI / 2],
    scale: [1, 1, 0.55],
  });
  const otherArm = group(torso, -0.02, 0.5, -0.27);
  add(otherArm, post(0.06, 0.072, 0.38, 8), 'coat', { at: [0.05, -0.17, 0], turn: [0, 0, 0.3] });

  /** Breathing, a slow turn, and a scarf in light wind. */
  function idle(time: number) {
    const lean = Math.sin(time * 1.7 + 0.6) * 0.02;
    const breath = 1 + Math.sin(time * 1.7) * 0.012;
    fighter.rotation.y = Math.sin(time * 0.55) * 0.2;
    body.scale.set(1 / Math.sqrt(breath), breath, 1 / Math.sqrt(breath));
    torso.rotation.z = lean;
    head.rotation.z = -lean * 0.6;
    swordArm.rotation.z = 0.62 - Math.sin(time * 1.7) * 0.05 - lean;
    otherArm.rotation.z = -0.155;
    scarf.forEach((link, i) => (link.rotation.z = (i ? 0.06 : 0.72) + Math.sin(time * 2.4 - i * 0.8) * 0.13));
  }

  const props = new Map<NonNullable<Look['props']>, THREE.Object3D>();
  function showProps(build: Look['props']) {
    for (const made of props.values()) made.visible = false;
    if (!build) return;
    const made = props.get(build) ?? build({ THREE, colors });
    if (!props.has(build)) {
      props.set(build, made);
      scene.add(made);
    }
    made.visible = true;
  }

  const day: [number, number] = [0x58b3cf, 0xf6ecc9];

  /** Makes the world look one way at one moment. Every setting is applied every time, so looks never leak. */
  function arrange(look: Look, time: number, viewDistance: number) {
    const surface = look.surface ?? 'smooth';
    for (const { mesh, color, full, simple } of parts) {
      mesh.material = materials.pick(color, surface);
      mesh.geometry = look.lowPoly ? simple : full;
    }
    for (const shell of outlines) shell.visible = !!look.outline;
    outline.uniforms.thickness!.value = look.outline ?? 0;
    materials.dimBackdrop(look.ground ?? 1);
    materials.glow('steel', look.glow?.sword);
    materials.glow('scarf', look.glow?.scarf);

    const [top, horizon] = look.sky ?? day;
    sky.uniforms.top!.value.setHex(top);
    sky.uniforms.horizon!.value.setHex(horizon);
    fog.color.setHex(horizon);
    // A camera pulled far back would see nothing but fog.
    [fog.near, fog.far] = viewDistance > 40 ? [900, 1000] : (look.fog ?? [10, 34]);

    ambient.intensity = look.ambient ?? 0.9;
    ambient.color.setHex(look.ambientColor ?? 0xe6f1ff);
    sun.color.setHex(look.sunColor ?? 0xfff0d8);
    sun.intensity = look.sun ?? 3.3;
    const drift = 1.25 + Math.sin(time * 0.5) * 0.3;
    sun.position.set(...(look.sunFrom ?? [Math.sin(drift) * 6.5, 4.6, Math.cos(drift) * 5.5]));
    backWarm.intensity = (look.backlight ?? 0) * 26;
    backCool.intensity = (look.backlight ?? 0) * 24;

    showProps(look.props);
    fighter.visible = !look.hide?.includes('fighter');
    stump.visible = !look.hide?.includes('stump');
    nearTree.visible = !look.hide?.includes('nearTree');
    idle(time);
  }

  return { scene, sun, arrange };
}
