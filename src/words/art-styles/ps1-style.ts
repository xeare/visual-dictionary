import type { BufferGeometry } from 'three';
import { defineWord } from '../../dictionary/word';
import type { PropKit } from '../../pictures/picture';

type Point = [number, number, number];

/** The same crude models twice. `old` snaps corners to a coarse grid and maps textures the cheap, flat way. */
const courtyard = (old: boolean) =>
  function build({ THREE, colors }: PropKit) {
    const all = new THREE.Group();
    const light = new THREE.Vector3(0.45, 0.75, 0.5).normalize();

    // 0 plain, 1 checkered floor, 2 crate, 3 cloth, 4 bricks
    function material(color: number, pattern: number, repeat: Point | [number, number] = [1, 1]) {
      return new THREE.ShaderMaterial({
        uniforms: {
          color: { value: new THREE.Color(color) },
          light: { value: light },
          repeat: { value: new THREE.Vector2(repeat[0], repeat[1]) },
        },
        vertexShader: /* glsl */ `
          uniform vec3 light;
          uniform vec2 repeat;
          varying vec2 where;
          varying float w, lit, away;
          void main() {
            vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.);
            away = p.w;
            ${old ? 'vec2 grid = vec2(44., 36.); p.xy = floor(p.xy / p.w * grid + .5) / grid * p.w;' : ''}
            gl_Position = p;
            w = ${old ? 'p.w' : '1.'};
            where = uv * repeat * w;
            vec3 n = normalize(mat3(modelMatrix) * normal);
            lit = .42 + .75 * max(dot(n, light), 0.) + .12 * n.y;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 color;
          varying vec2 where;
          varying float w, lit, away;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
          void main() {
            vec2 at = where / w;
            vec2 dot_ = floor(at * 16.) / 16.;
            float speck = .86 + .28 * hash(dot_ * 37.);
            vec3 c = color * speck;
            vec2 q = fract(dot_);
            ${
              [
                '',
                'c = (mod(floor(at.x) + floor(at.y), 2.) < .5 ? vec3(.62, .5, .36) : vec3(.12, .1, .14)) * speck;',
                'float frame = min(min(q.x, 1. - q.x - .06), min(q.y, 1. - q.y - .06)); c *= frame < .1 ? 1.35 : abs(q.x - q.y) < .09 ? 1.25 : mod(floor(q.x * 8.), 2.) < .5 ? .62 : .75;',
                'c *= mod(floor(q.y * 8.), 4.) < .5 ? .7 : 1.;',
                'vec2 b = vec2(at.x * 2. + .5 * mod(floor(at.y * 4.), 2.), at.y * 4.); vec2 f = fract(b); c = (f.x < .1 || f.y < .18) ? color * .35 : color * (.75 + .5 * hash(floor(b))) * speck;',
              ][pattern]
            }
            c *= lit;
            c = mix(c, vec3(.1, .13, .2), smoothstep(5.5, 11., away));
            gl_FragColor = vec4(c, 1.);
          }`,
      });
    }
    function add(
      geometry: BufferGeometry,
      made: ReturnType<typeof material>,
      at: Point,
      turn: Point = [0, 0, 0],
      scale: Point = [1, 1, 1],
    ) {
      const mesh = new THREE.Mesh(geometry, made);
      mesh.position.set(...at);
      mesh.rotation.set(...turn);
      mesh.scale.set(...scale);
      mesh.frustumCulled = false;
      all.add(mesh);
    }
    const post = (top: number, bottom: number, height: number, sides = 5) =>
      new THREE.CylinderGeometry(top, bottom, height, sides).toNonIndexed();
    const faceted = <T extends BufferGeometry>(geometry: T) => {
      const flat = geometry.index ? geometry.toNonIndexed() : geometry;
      flat.computeVertexNormals();
      return flat;
    };

    // A floor and walls made of very large triangles, where flat texture mapping bends the most
    add(new THREE.PlaneGeometry(9, 8), material(0xffffff, 1, [11, 10]), [1, 0, 0], [-Math.PI / 2, 0, 0]);
    const wall = material(0xa04c36, 4, [2, 2]);
    for (let x = -1; x <= 1; x++) add(new THREE.PlaneGeometry(4, 4), wall, [x * 4, 2, -4]);
    add(new THREE.PlaneGeometry(6.5, 4), material(0xa04c36, 4, [4, 2]), [-2.1, 2, -0.8], [0, Math.PI / 2, 0]);
    const crate = material(0xb8803f, 2);
    add(new THREE.BoxGeometry(0.95, 0.95, 0.95), crate, [1.6, 0.48, -0.9], [0, 0.6, 0]);
    add(new THREE.BoxGeometry(0.75, 0.75, 0.75), crate, [1.5, 1.33, -0.95], [0, 0.15, 0]);

    // The fighter, from as few triangles as will still read
    const boot = material(colors.boot!, 0);
    const coat = material(0x3a68c0, 3);
    const skin = material(colors.skin!, 0);
    const cap = material(0x9a5228, 0);
    const band = material(colors.capBand!, 0);
    const scarf = material(colors.scarf!, 0);
    const steel = material(0xb9c4d0, 0);
    add(faceted(post(0.1, 0.11, 0.34)), boot, [-0.22, 0.17, -0.03]);
    add(faceted(post(0.1, 0.11, 0.34)), boot, [0, 0.17, 0.23]);
    add(faceted(post(0.2, 0.42, 0.68, 6)), coat, [-0.12, 0.62, 0.1]);
    add(faceted(new THREE.SphereGeometry(0.4, 7, 5)), skin, [-0.12, 1.25, 0.1]);
    add(
      faceted(new THREE.SphereGeometry(0.5, 7, 3, 0, Math.PI * 2, 0, Math.PI * 0.5)),
      cap,
      [-0.12, 1.33, 0.1],
    );
    add(faceted(post(0.55, 0.53, 0.12, 7)), band, [-0.12, 1.33, 0.1], [0, -Math.PI / 2, 0]);
    add(faceted(post(0.03, 0.06, 0.24, 4)), band, [-0.15, 1.88, 0.1], [0, 0, 0.25]);
    for (const a of [0.35, 1.02])
      add(
        faceted(new THREE.OctahedronGeometry(0.085)),
        material(0x0a0808, 0),
        [-0.12 + Math.cos(a) * 0.38, 1.18, 0.1 + Math.sin(a) * 0.38],
        [0, 0, 0],
        [1, 1.5, 1],
      );
    add(faceted(post(0.31, 0.33, 0.16, 6)), scarf, [-0.12, 0.93, 0.1]);
    add(faceted(new THREE.BoxGeometry(0.95, 0.17, 0.06)), scarf, [-0.62, 0.6, 0.22], [0, 0, 0.82]);
    const along = (d: number): Point => [-0.04 + d * Math.cos(0.6), 0.8 + d * Math.sin(0.6), 0.4];
    add(faceted(post(0.07, 0.085, 0.36, 4)), coat, along(0.17), [0, 0, Math.PI / 2 + 0.6]);
    add(faceted(new THREE.OctahedronGeometry(0.11)), skin, along(0.38));
    add(faceted(new THREE.BoxGeometry(0.07, 0.32, 0.1)), band, along(0.47), [0, 0, 0.6]);
    add(faceted(new THREE.BoxGeometry(0.85, 0.12, 0.05)), steel, along(0.92), [0, 0, 0.6]);
    // High above the usual scenery, so none of it shows
    all.position.y = 30;
    return all;
  };

export default defineWord({
  name: 'PS1 style',
  summary: 'Chunky 3D that wobbles and warps',
  meaning:
    'It looks like 3D from the mid 1990s: a coarse, blocky picture, few speckled colors, corners that jitter as things move, and straight lines in floor and wall textures that bend and swim.',
  ask: 'Use PS1 style: render at 320x240 without smoothing, snap vertices to that coarse grid so they jitter, use affine texture mapping so textures warp, dither to 15-bit color. Do not stop at low resolution.',
  right: [
    'Straight floor lines bend and kink',
    'Corners twitch in small steps when things move',
    'Big hard pixels and speckled color',
  ],
  wrong: [
    'Clean, steady shapes with few triangles (that is low poly)',
    'Flat drawings made of squares (that is pixel art)',
    'Sharp, smooth textures on old-looking models',
  ],
  searches:
    'psx playstation retro 90s old 3d wobbly textures jitter warping crunchy low res silent hill horror n64 haunted affine vertex snapping',
  confusedWith: ['low-poly', 'pixel-art', 'dithering'],
  order: 35,
  picture: {
    kind: 'scene',
    still: 1.1,
    camera: ({ time }) => {
      const a = 0.12 + Math.sin(time * 0.9) * 0.3;
      return {
        from: [Math.sin(a) * 6.2, 31.75, Math.cos(a) * 6.2],
        at: [0.15, 30.95, 0],
        height: 2.35,
        width: 2.9,
      };
    },
    setting: { hide: ['fighter', 'stump', 'nearTree'], sky: [0x59646f, 0x59646f], fog: [4, 9] },
    opposite: { props: courtyard(false) },
    look: {
      props: courtyard(true),
      pixelRows: 132,
      effect: {
        glsl: /* glsl */ `
const float grid[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.);
vec3 effect(vec2 uv) {
  ivec2 cell = ivec2(mod(floor(uv / texel), 4.));
  vec3 c = screen(scene(uv));
  return floor(c * 20. + (grid[cell.x + cell.y * 4] + .5) / 16.) / 20.;
}`,
      },
    },
  },
});
