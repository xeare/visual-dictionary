import { defineWord } from '../../dictionary/word';
import type { PropKit } from '../../pictures/picture';

const across = 40;
const down = 40;

/** The fighter as 40 by 40 pixels, in 14 colors, with a dark outline. */
function fighterPixels() {
  const near = (x: number, y: number, a: [number, number], b: [number, number], r: number) => {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < r;
  };
  // y runs up from the feet
  const colorAt = (x: number, y: number): number | undefined => {
    if (near(x, y, [23.5, 16.5], [36.5, 25.5], 1.15)) return x - y > 9.2 ? 0x9fb3c8 : 0xf4fbff;
    if (near(x, y, [21.4, 18.6], [24.6, 13.8], 0.95)) return 0x5a331d;
    if (Math.hypot(x - 21.3, y - 15) < 1.9) return 0xf2c791;
    if (near(x, y, [15.5, 14], [20, 14.4], 1.5)) return y > 14.2 ? 0x4a78c8 : 0x2f5597;
    if (x > 13 && x < 15 && y > 34 && y < 38) return 0x5a331d;
    const cap = Math.hypot((x - 14) / 9.6, (y - 25.5) / 9.6);
    if (y > 27 && cap < 1) {
      const lit = (x - 17) * 0.5 + (y - 31);
      return lit > 2.2 ? 0xc07a45 : lit > -2.5 ? 0x9a5a34 : 0x6b3c22;
    }
    if (y > 25 && y <= 27 && Math.abs(x - 14) < 10) return x > 16 ? 0x6b3c22 : 0x4a2817;
    if (y > 20 && y < 24 && ((x > 16 && x < 18) || (x > 20 && x < 22))) return 0x17130f;
    if (Math.hypot(x - 14, y - 23) < 8.2 && y > 15) return x < 9.5 || y < 17.5 ? 0xd9a06a : 0xf6d3a6;
    if (y > 13 && y < 17 && Math.abs(x - 13.5) < 6.5) return y > 15 ? 0xffd24a : 0xe09a1c;
    if (near(x, y, [8, 14], [2.2, 6.5], 1.9)) return x + y > 17 ? 0xffbd2e : 0xd98f1c;
    if (y > 4 && y <= 14 && Math.abs(x - 13.5) < 8.6 - 0.42 * (y - 4))
      return y < 5.5 ? 0x24407a : x > 16 ? 0x4a78c8 : x > 9.5 ? 0x2f5597 : 0x24407a;
    if (y <= 4 && y > 0.5 && ((x > 8.5 && x < 12) || (x > 14.5 && x < 18.5))) return 0x3b2a25;
    return undefined;
  };
  const cells = Array.from({ length: across * down }, (_, i) =>
    colorAt((i % across) + 0.5 - 1, Math.floor(i / across) + 0.5 - 1),
  );
  const outlined = cells.map((cell, i) => {
    if (cell !== undefined) return cell;
    const x = i % across;
    const beside = [x > 0 && i - 1, x < across - 1 && i + 1, i - across, i + across];
    return beside.some((n) => n !== false && cells[n] !== undefined) ? 0x1d1420 : undefined;
  });
  return new Uint8Array(
    outlined.flatMap((c) => (c === undefined ? [0, 0, 0, 0] : [c >> 16, (c >> 8) & 255, c & 255, 255])),
  );
}

/** A small stage of stone and grass blocks, textured with square pixels, with or without the flat fighter on it. */
const diorama = (flatFighter: boolean) =>
  function build({ THREE }: PropKit) {
    const all = new THREE.Group();
    const textured = (pixels: Uint8Array, w: number, h: number) => {
      const map = new THREE.DataTexture(pixels, w, h);
      map.colorSpace = THREE.SRGBColorSpace;
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.needsUpdate = true;
      return map;
    };
    const paint = (seed: number, shades: number[], joints?: number) => {
      const pixels = Array.from({ length: 256 }, (_, i) => {
        const [x, y] = [i % 16, i >> 4];
        const chance = Math.abs(Math.sin(x * 12.99 + y * 78.23 + seed) * 43758.5) % 1;
        const row = y >> 3;
        const joint = joints !== undefined && (y % 8 === 0 || (x + row * 4) % 8 === 0);
        const c = joint ? joints : shades[Math.floor(chance ** 1.6 * shades.length)]!;
        return [c >> 16, (c >> 8) & 255, c & 255, 255];
      });
      return new THREE.MeshStandardMaterial({
        map: textured(new Uint8Array(pixels.flat()), 16, 16),
        roughness: 0.95,
      });
    };
    const stone = paint(1, [0x8a8794, 0x7c7988, 0x9a97a2], 0x4d4a5c);
    const grass = paint(5, [0x6f9a3e, 0x5f8a36, 0x8bb64a, 0x4f7a30]);
    const dirt = paint(9, [0x8a5a3a, 0x7a4c30, 0x9c6a44]);
    const cube = new THREE.BoxGeometry(0.7, 0.7, 0.7);
    const put = (x: number, y: number, z: number, side: typeof stone, top = side) => {
      const mesh = new THREE.Mesh(cube, [side, side, top, side, side, side]);
      mesh.position.set(x * 0.7, y * 0.7 + 0.35, z * 0.7);
      mesh.castShadow = mesh.receiveShadow = true;
      all.add(mesh);
    };
    for (let x = -7; x <= 7; x++)
      for (let z = -6; z <= 6; z++) put(x, -0.97, z, dirt, (x * 7 + z * 3) % 5 && z !== 0 ? grass : stone);
    for (const [x, tall] of [
      [-3, 2],
      [-2, 1],
      [2, 1],
      [3, 3],
      [4, 2],
      [-4, 3],
      [-5, 2],
      [5, 3],
    ] as const)
      for (let y = 0; y < tall; y++) put(x, y, -2, stone, y === tall - 1 ? grass : stone);
    put(2, 0, 0, stone, grass);
    put(3, 0, 1, stone, grass);

    if (flatFighter) {
      const map = textured(fighterPixels(), across, down);
      const sprite = new THREE.Mesh(
        new THREE.PlaneGeometry(2.05, 2.05),
        new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 }),
      );
      sprite.position.set(0.18, 1.02, 0.1);
      sprite.castShadow = true;
      all.add(sprite);
    }
    return all;
  };

export default defineWord({
  name: 'Pixel sprites in 3D',
  summary: 'Flat pixel people, real 3D world',
  meaning:
    'Characters are flat pixel drawings, but the world they stand in is truly 3D, with real light, cast shadows and a soft blur in front and behind. Often called HD-2D.',
  ask: 'Use 2D pixel-art sprites for characters, always facing the camera, inside a real 3D world with cast shadows, blurred foreground and background, and soft glow. Do not model the characters in 3D.',
  right: [
    'Hard square pixels on the character',
    'The flat character casts a real shadow',
    'Blur in front of and behind the scene',
  ],
  wrong: [
    'The whole picture is flat pixels (that is pixel art)',
    'The world is made of cubes (that is voxel)',
    'Sprites with no shadow, which seem to float',
  ],
  searches:
    'hd-2d hd2d 2.5d octopath traveler triangle strategy paper sprites billboard diorama retro rpg pixel characters 3d background',
  confusedWith: ['pixel-art', 'billboard', 'voxel'],
  order: 52,
  picture: {
    kind: 'scene',
    still: 0.5,
    camera: ({ time }) => ({
      from: [Math.sin(time * 0.6) * 1.1, 3.3, 7.4],
      at: [0.2, 0.93, 0],
      height: 2.35,
      width: 2.7,
    }),
    setting: {
      sunFrom: [-3.4, 4.2, 4.6],
      sunColor: 0xffd9a0,
      sun: 4.6,
      ambient: 0.8,
      sky: [0x35506e, 0xd8b890],
      hide: ['stump', 'nearTree'],
      effect: {
        depth: true,
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  float here = distanceAt(uv);
  float reach = clamp(abs(here - 7.75) - .7, 0., 3.) * .0105;
  vec3 sum = vec3(0.), glow = vec3(0.);
  float total = 0.;
  for (int i = 0; i < 48; i++) {
    float r = sqrt((float(i) + .5) / 48.), a = float(i) * 2.39996;
    vec2 way = vec2(cos(a) / aspect, sin(a)) * r;
    vec2 to = uv + way * max(reach, .3 * texel.y);
    float w = distanceAt(to) > here - .5 ? 1. : .15;
    sum += scene(to) * w;
    total += w;
    glow += max(dot(scene(uv + way * .07), vec3(.3, .59, .11)) - .5, 0.) * vec3(1., .85, .6) / 48.;
  }
  return screen(sum / total + glow * .9);
}`,
      },
    },
    opposite: { props: diorama(false) },
    look: { props: diorama(true), hide: ['fighter', 'stump', 'nearTree'] },
  },
});
