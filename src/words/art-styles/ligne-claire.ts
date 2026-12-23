import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Ligne claire',
  summary: 'Clean black outlines, flat bright colors',
  meaning:
    'Every shape gets a crisp, uniform black ink outline filled with bright, completely flat color. Unlike cel shading, there are no dark shadow bands, gradients, or cross-hatching, giving a clean Franco-Belgian comic look.',
  ask: 'Use a ligne claire style: crisp, uniform 1 to 2 pixel black ink outlines around every shape with completely flat, bright solid color fills, and no shadow bands, gradients, or hatching.',
  right: [
    'Crisp, uniform-weight black ink outlines around every shape and detail',
    'Bright, completely flat solid color fills with no gradients or shadow bands',
  ],
  wrong: [
    'Two or three dark shadow bands across shapes (that is cel shading)',
    'Stepped color bands with no ink outlines (that is posterization)',
    'Dotted or lined shading in shadows (that is halftone or hatching)',
  ],
  searches:
    'tintin moebius sable herge clear line flat franco belgian comic european bande dessinee vector clean ink outlines unshaded solid fills',
  confusedWith: ['cel-shading', 'comic-book', 'posterization', 'halftone', 'flat-vector'],
  order: 15,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x60bbd2, 0xecf6e2],
      fog: [60, 140],
      sunFrom: [5.4, 5.2, 4.4],
      sunColor: 0xfff3de,
      sun: 3.3,
      ambientColor: 0xdceeff,
      ambient: 0.9,
      ground: 1.0,
    },
    look: {
      // Match HemisphereLight skyColor to its groundColor (0x9a8460) with sun off
      // so every surface receives perfectly uniform, unshaded, shadowless light.
      sun: 0,
      ambientColor: 0x9a8460,
      ambient: 2.0,
      sky: [0xaee2e3, 0xaee2e3],
      effect: {
        depth: true,
        glsl: /* glsl */ `
const vec3 HEMI = vec3(0.323143, 0.230740, 0.116971) * (2.0 / 3.14159265);

vec3 flatAt(vec2 uv) {
  float s = solid(uv);
  vec3 c = bright(uv);
  if (s > 0.5) {
    vec3 albedo = c / HEMI;
    float peak = max(albedo.r, max(albedo.g, albedo.b));
    if (peak > 1.0) albedo /= peak;
    vec3 disp = screen(albedo);
    float lum = dot(disp, vec3(0.299, 0.587, 0.114));
    disp = mix(vec3(lum), disp, 1.08);
    return clamp(disp, 0.0, 1.0);
  }
  return screen(c);
}

float edgePair(vec2 uv, vec2 o, vec3 c0, float s0, float d0, float inv0) {
  vec2 p1 = uv + o;
  vec2 p2 = uv - o;
  float s1 = solid(p1);
  float s2 = solid(p2);
  float sil = max(abs(s1 - s2), max(abs(s0 - s1), abs(s0 - s2)));

  vec3 c1 = flatAt(p1);
  vec3 c2 = flatAt(p2);
  float colDiff = max(length(c1 - c2), max(length(c0 - c1), length(c0 - c2)));
  float colEdge = smoothstep(0.065, 0.145, colDiff);

  // 1/depth is linear on every flat plane, so its second difference is zero on
  // receding ground and spikes only at real occlusion jumps or sharp corners.
  float d1 = distanceAt(p1);
  float d2 = distanceAt(p2);
  float lap = d0 * abs((1.0 / d1) + (1.0 / d2) - 2.0 * inv0);
  float depthEdge = smoothstep(0.011, 0.032, lap) * step(0.5, s0) * step(0.5, min(s1, s2));

  return max(max(sil, colEdge), depthEdge);
}

vec3 effect(vec2 uv) {
  vec3 c0 = flatAt(uv);
  float s0 = solid(uv);
  float d0 = distanceAt(uv);
  float inv0 = 1.0 / d0;

  // Resolution-adaptive uniform pen width so crisp lines read cleanly even at card size
  float r = max(0.0022, texel.y * 1.2);
  vec2 sc = vec2(1.0 / aspect, 1.0) * r;

  // 8 evenly-spaced opposing diameters around a circle for smooth isotropic ink anti-aliasing
  float sum = 0.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * (3.14159265 / 8.0);
    vec2 o = vec2(cos(a), sin(a)) * sc;
    sum += edgePair(uv, o, c0, s0, d0, inv0);
  }
  float ink = smoothstep(0.10, 0.56, sum / 8.0);

  vec3 inkColor = vec3(0.055, 0.050, 0.055);
  return mix(c0, inkColor, ink);
}
`,
      },
    },
    camera: { from: [0.35, 1.18, 7.35], at: [1.1, 1.48, -0.5], height: 3.05, width: 4.05 },
  },
});
