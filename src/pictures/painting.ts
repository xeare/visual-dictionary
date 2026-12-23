import * as THREE from 'three';
import type { PaintedPicture } from './picture';

/**
 * What a painted picture's GLSL can use. It must define `vec3 picture(vec2 p)`, where p is 0,0 in
 * the middle and 1 at the top, and return linear light. For 3D it also defines `float map(vec3 p)`,
 * the distance from p to the nearest surface.
 *
 *   on, time, aspect           1 for "with" and 0 for "without", seconds, width over height
 *   hash, noise, fbm           0 to 1; noise and fbm take a vec2 or a vec3
 *   turn(a)                    2D rotation: p.xz *= turn(a)
 *   box, capsule, ring, cone   distances to shapes; blend(a, b, k) melts two together
 *   ray(p, from, at, zoom)     direction a pixel looks in
 *   march(from, way, far)      distance to the first surface, or -1
 *   normalAt, occlusion        the way a surface faces, and how open it is (0 to 1)
 *   shadow(p, light, soft)     0 in shadow, 1 in light; soft about 0.02 to 0.3
 *   shine(...)                 direct light on a surface: matte plus highlight
 *   studio(way, rough)         a photo studio to reflect, blurrier as rough goes up
 *   day(way)                   a simple blue sky
 */
const library = /* glsl */ `
#define PI 3.14159265
varying vec2 vUv;
uniform float on, time, aspect;
uniform int zero;
// The built-in versions are undefined for edges given high to low, and for slightly negative bases.
float ramp(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0., 1.); return t * t * (3. - 2. * t); }
vec2 ramp(float a, float b, vec2 x) { vec2 t = clamp((x - a) / (b - a), 0., 1.); return t * t * (3. - 2. * t); }
vec3 ramp(float a, float b, vec3 x) { vec3 t = clamp((x - a) / (b - a), 0., 1.); return t * t * (3. - 2. * t); }
float power(float a, float b) { return pow(max(a, 0.), b); }
vec3 power(vec3 a, vec3 b) { return pow(max(a, 0.), b); }
#define smoothstep ramp
#define pow power
float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float hash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float fbm(vec2 p) { float sum = 0., size = .5; for (int i = 0; i < 5; i++) { sum += noise(p) * size; p = p * 2.03 + 17.; size *= .5; } return sum; }
float fbm(vec3 p) { float sum = 0., size = .5; for (int i = 0; i < 4; i++) { sum += noise(p) * size; p = p * 2.03 + 17.; size *= .5; } return sum; }
mat2 turn(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
float box(vec3 p, vec3 size, float corner) { vec3 q = abs(p) - size + corner; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - corner; }
float box(vec2 p, vec2 size, float corner) { vec2 q = abs(p) - size + corner; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - corner; }
float capsule(vec3 p, vec3 a, vec3 b, float r) { vec3 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)) - r; }
float ring(vec3 p, float radius, float thick) { return length(vec2(length(p.xz) - radius, p.y)) - thick; }
float cylinder(vec3 p, float radius, float halfHeight) { vec2 d = vec2(length(p.xz) - radius, abs(p.y) - halfHeight); return min(max(d.x, d.y), 0.) + length(max(d, 0.)); }
float cone(vec3 p, float radius, float height) { vec2 q = vec2(length(p.xz), p.y); vec2 side = normalize(vec2(height, radius)); return max(dot(q - vec2(0., height), side), -q.y); }
float blend(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float luma(vec3 c) { return dot(c, vec3(.3, .59, .11)); }

float map(vec3 p);
vec3 ray(vec2 p, vec3 from, vec3 at, float zoom) {
  vec3 ahead = normalize(at - from), right = normalize(cross(ahead, vec3(0, 1, 0)));
  return normalize(ahead * zoom + right * p.x + cross(right, ahead) * p.y);
}
float march(vec3 from, vec3 way, float far) {
  float t = 0.;
  for (int i = zero; i < 110; i++) {
    float d = map(from + way * t);
    if (d < .0012 * (1. + t * .4)) return t;
    t += d * .92;
    if (t > far) break;
  }
  return -1.;
}
vec3 normalAt(vec3 p) {
  vec3 n = vec3(0.);
  for (int i = zero; i < 4; i++) {
    vec3 e = .5773 * (2. * vec3((((i + 3) >> 1) & 1), ((i >> 1) & 1), (i & 1)) - 1.);
    n += e * map(p + .0009 * e);
  }
  return normalize(n);
}
float shadow(vec3 p, vec3 light, float soft) {
  float seen = 1., t = .03;
  for (int i = zero; i < 40; i++) {
    float d = map(p + light * t);
    seen = min(seen, .5 + .5 * d / (soft * t));
    if (seen < 0.) break;
    t += clamp(d, .02, .3);
    if (t > 9.) break;
  }
  seen = clamp(seen, 0., 1.);
  return seen * seen * (3. - 2. * seen);
}
float occlusion(vec3 p, vec3 n) {
  float shut = 0., weight = 1.;
  for (int i = zero; i < 5; i++) {
    float h = .02 + .11 * float(i);
    shut += (h - map(p + n * h)) * weight;
    weight *= .78;
  }
  return clamp(1. - 1.5 * shut, 0., 1.);
}
vec3 shine(vec3 n, vec3 way, vec3 light, vec3 color, float metal, float rough) {
  vec3 h = normalize(light - way);
  float nl = max(dot(n, light), 0.), nv = max(dot(n, -way), .02), nh = max(dot(n, h), 0.);
  float a = max(rough * rough, .004), a2 = a * a, d = nh * nh * (a2 - 1.) + 1., k = (rough + 1.) * (rough + 1.) / 8.;
  vec3 f0 = mix(vec3(.04), color, metal), f = f0 + (1. - f0) * pow(1. - max(dot(h, -way), 0.), 5.);
  vec3 spec = f * min(a2 / (PI * d * d), 60.) / (4. * (nl * (1. - k) + k) * (nv * (1. - k) + k));
  return (color * (1. - metal) * (1. - f) / PI + spec) * nl * PI;
}
vec3 studio(vec3 way, float rough) {
  float blur = .02 + rough * .75;
  vec3 c = mix(vec3(.1, .1, .12), vec3(.38, .4, .45), smoothstep(-.3 - blur, .5 + blur, way.y));
  float power = mix(1., .4, rough);
  // A big soft panel at the left, a tall strip at the right, a round lamp above.
  vec2 left = vec2(atan(way.x, way.z) + .75, way.y - .42);
  c += vec3(3.4, 3.2, 2.9) * power * smoothstep(blur, -blur, box(left, vec2(.34, .3), .02));
  vec2 right = vec2(atan(way.x, way.z) - 1.25, way.y - .2);
  c += vec3(1.5, 2., 2.7) * power * smoothstep(blur, -blur, box(right, vec2(.1, .55), .02));
  c += vec3(1.7) * power * smoothstep(.78 - blur * .8, .8 + blur * .6, way.y);
  return c;
}
vec3 day(vec3 way) { return mix(vec3(.62, .78, .92), vec3(.13, .34, .74), smoothstep(-.05, .8, way.y)); }
`;

const main = /* glsl */ `
void main() {
  vec3 c = max(picture((vUv * 2. - 1.) * vec2(aspect, 1.)), 0.);
  // Rolls off the brightest light so highlights keep some color.
  c = mix(c, .7 + .3 * (1. - exp(-(c - .7) / .3)), step(.7, c));
  gl_FragColor = vec4(mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)), 1.);
}`;

/** Draws painted pictures, each compiled once and without holding up the page. */
export function createPainter(renderer: THREE.WebGLRenderer) {
  const compiled = new Map<string, { material: THREE.ShaderMaterial; ready: boolean }>();
  const camera = new THREE.Camera();
  const sheet = new THREE.PlaneGeometry(2, 2);

  const sceneFor = (material: THREE.Material) => {
    const quad = new THREE.Mesh(sheet, material);
    quad.frustumCulled = false;
    return new THREE.Scene().add(quad);
  };

  function programFor(glsl: string) {
    const known = compiled.get(glsl);
    if (known) return known;
    const material = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { on: { value: 1 }, time: { value: 0 }, aspect: { value: 1 }, zero: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: [
        library,
        glsl,
        glsl.includes('float map(') ? '' : 'float map(vec3 p) { return 1e3; }',
        main,
      ].join('\n'),
    });
    const made = { material, ready: false };
    compiled.set(glsl, made);
    const settle = () => (made.ready = true);
    renderer.compileAsync(sceneFor(material), camera).then(settle, settle);
    return made;
  }

  const scenes = new Map<string, THREE.Scene>();

  /** Paints into the current render target. With `patient`, returns false while still compiling. */
  return (
    { glsl }: PaintedPicture,
    { time, on, aspect, patient }: { time: number; on: boolean; aspect: number; patient: boolean },
  ) => {
    const { material, ready } = programFor(glsl);
    if (patient && !ready) return false;
    const { uniforms } = material;
    uniforms.on!.value = on ? 1 : 0;
    uniforms.time!.value = time;
    uniforms.aspect!.value = aspect;
    const scene = scenes.get(glsl) ?? sceneFor(material);
    scenes.set(glsl, scene);
    renderer.render(scene, camera);
    return true;
  };
}
