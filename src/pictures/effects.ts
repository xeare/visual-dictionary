import * as THREE from 'three';

/**
 * What an effect's GLSL can use. It must define `vec3 effect(vec2 uv)` and return a display color.
 *
 *   scene(uv)            the finished frame, linear light, capped just above white
 *   bright(uv)           the same without the cap, so glowing things read above 1
 *   solid(uv)            1 where an object is, 0 where the sky shows
 *   distanceAt(uv)       distance from the camera (needs `depth: true`)
 *   screen(color)        linear light to display color; call it once, on the way out
 *   calm(uv, reach)      the calmest nearby patch of color, which keeps edges while losing detail
 *   noise(p), hash(p)    0 to 1, smooth or per-point
 *   even(uv)             uv with the picture's shape taken out, so circles stay round
 *   aspect, time, texel  width over height, seconds, and the size of one pixel
 */
const library = /* glsl */ `
varying vec2 vUv;
uniform sampler2D frame, depthMap;
uniform vec2 texel, range;
uniform float aspect, time;
// The built-in versions are undefined for edges given high to low, and for slightly negative bases.
float ramp(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0., 1.); return t * t * (3. - 2. * t); }
vec2 ramp(float a, float b, vec2 x) { vec2 t = clamp((x - a) / (b - a), 0., 1.); return t * t * (3. - 2. * t); }
vec3 ramp(float a, float b, vec3 x) { vec3 t = clamp((x - a) / (b - a), 0., 1.); return t * t * (3. - 2. * t); }
float power(float a, float b) { return pow(max(a, 0.), b); }
vec3 power(vec3 a, vec3 b) { return pow(max(a, 0.), b); }
#define smoothstep ramp
#define pow power
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec3 screen(vec3 c) {
  c = clamp(c, 0., 1.);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
}
vec3 bright(vec2 uv) { return texture2D(frame, uv).rgb; }
vec3 scene(vec2 uv) { return min(bright(uv), vec3(1.3)); }
float solid(vec2 uv) { return texture2D(frame, uv).a; }
vec2 even(vec2 uv) { return uv * vec2(aspect, 1.); }
float distanceAt(vec2 uv) {
  float d = texture2D(depthMap, uv).r * 2. - 1.;
  return 2. * range.x * range.y / (range.y + range.x - d * (range.y - range.x));
}
vec3 calm(vec2 uv, float reach) {
  vec3 best = vec3(0.);
  float calmest = 1e9;
  vec2 stride = max(vec2(reach / aspect, reach) / 5., texel);
  for (int corner = 0; corner < 4; corner++) {
    vec2 way = vec2(corner == 0 || corner == 2 ? -1. : 1., corner < 2 ? -1. : 1.);
    vec3 sum = vec3(0.), squares = vec3(0.);
    for (int i = 0; i <= 5; i++) for (int j = 0; j <= 5; j++) {
      vec3 c = scene(uv + way * vec2(i, j) * stride);
      sum += c;
      squares += c * c;
    }
    sum /= 36.;
    vec3 spread = abs(squares / 36. - sum * sum);
    float unrest = spread.r + spread.g + spread.b;
    if (unrest < calmest) { calmest = unrest; best = sum; }
  }
  return best;
}
`;

const plain = 'vec3 effect(vec2 uv) { return screen(scene(uv)); }';

export interface EffectInput {
  frame: THREE.Texture;
  depth: THREE.Texture | null;
  width: number;
  height: number;
  aspect: number;
  time: number;
  near: number;
  far: number;
}

/** Draws a finished frame to the renderer's canvas through an effect. Compiles each effect once. */
export function createEffectPass(renderer: THREE.WebGLRenderer) {
  const compiled = new Map<string, THREE.ShaderMaterial>();
  const camera = new THREE.Camera();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const scene = new THREE.Scene().add(quad);

  function materialFor(glsl: string) {
    const known = compiled.get(glsl);
    if (known) return known;
    const material = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        frame: { value: null },
        depthMap: { value: null },
        texel: { value: new THREE.Vector2() },
        range: { value: new THREE.Vector2() },
        aspect: { value: 1 },
        time: { value: 0 },
      },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `${library}\n${glsl}\nvoid main() { gl_FragColor = vec4(effect(vUv), 1.); }`,
    });
    compiled.set(glsl, material);
    return material;
  }

  return (glsl: string = plain, input: EffectInput) => {
    const material = materialFor(glsl);
    const { uniforms } = material;
    uniforms.frame!.value = input.frame;
    uniforms.depthMap!.value = input.depth;
    uniforms.texel!.value.set(1 / input.width, 1 / input.height);
    uniforms.range!.value.set(input.near, input.far);
    uniforms.aspect!.value = input.aspect;
    uniforms.time!.value = input.time;
    quad.material = material;
    renderer.render(scene, camera);
  };
}
