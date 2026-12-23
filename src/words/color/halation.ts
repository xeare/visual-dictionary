import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Halation',
  summary: 'Warm red-orange glow around bright edges',
  meaning:
    'A tight red-orange glow that bleeds around bright lights and high-contrast edges. On real film, intense light passes through the emulsion and bounces back off the film base into the red-sensitive layer.',
  ask: 'Add photographic halation: bleed a tight red-orange glow 4 to 12 pixels out from only the brightest highlights and high-contrast edges, without tinting the whole frame or adding wide same-color bloom.',
  right: [
    'Tight red-orange fringe around bright lights and backlit edges',
    'Glow stays warm red-orange even around white or cool light',
  ],
  wrong: [
    'A wide halo matching the light color (that is bloom)',
    'Fine flickering speckle across the whole frame (that is film grain)',
    'A red tint over the whole picture',
  ],
  searches:
    'film analog red orange fringe glow emulsion 35mm cinematic vintage bleed halo kodak cinestill highlight',
  confusedWith: ['bloom', 'film-grain', 'film-burn'],
  order: 52,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x142048, 0xf2f6ff],
      fog: [22, 68],
      ambient: 0.34,
      ambientColor: 0x455a8a,
      sun: 0.55,
      sunFrom: [-2.5, 1.6, -8.5],
      sunColor: 0xd4e2f8,
      ground: 0.28,
      glow: { sword: [0xe8f4ff, 2.8] },
    },
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 base = scene(uv);
  float baseLuma = dot(base, vec3(.299, .587, .114));
  float onSolid = solid(uv);

  float innerSky = 0.;
  float innerHot = 0.;
  float innerW = 0.;
  float outerSky = 0.;
  float outerHot = 0.;
  float outerW = 0.;
  float turn = hash(floor(even(uv) * 700.)) * 6.28318;

  for (int i = 0; i < 128; i++) {
    float along = (float(i) + .5) / 128.;
    float angle = float(i) * 2.39996 + turn;
    vec2 dir = vec2(cos(angle) / aspect, sin(angle));

    // Tight inner fringe: bright sky horizon + emissive lamp & sword
    vec2 p1 = clamp(uv + dir * pow(along, .72) * .022, .001, .999);
    vec3 b1 = bright(p1);
    float l1 = dot(b1, vec3(.299, .587, .114));
    float peak1 = max(l1, max(b1.r, max(b1.g, b1.b)) * .85);
    float s1 = smoothstep(.42, .80, l1) * .62;
    float h1 = min(smoothstep(.88, 1.32, peak1) * 1.35 + max(l1 - 1.25, 0.) * .45, 2.1);
    float w1 = exp(-along * 2.2);
    innerSky += s1 * w1;
    innerHot += h1 * w1;
    innerW += w1;

    // Medium crimson-red film-base scatter around the hottest sources (sword & streetlamp)
    vec2 p2 = clamp(uv + dir * pow(along, .78) * .058, .001, .999);
    vec3 b2 = bright(p2);
    float l2 = dot(b2, vec3(.299, .587, .114));
    float peak2 = max(l2, max(b2.r, max(b2.g, b2.b)) * .85);
    float s2 = smoothstep(.46, .84, l2) * .32;
    float h2 = min(smoothstep(.86, 1.30, peak2) * 1.50 + max(l2 - 1.2, 0.) * .55, 2.3);
    float w2 = exp(-along * 2.6);
    outerSky += s2 * w2;
    outerHot += h2 * w2;
    outerW += w2;
  }

  // Sky-edge halation bleeds into dark solid silhouettes without tinting the open sky itself
  float tightGlow = (innerHot + innerSky * onSolid) / innerW;
  float wideGlow = (outerHot + outerSky * onSolid) / outerW;

  float darkMask = mix(1., .14, smoothstep(.50, 1.0, baseLuma));
  vec3 halation = (
    tightGlow * vec3(1.0, .15, .012) * 1.35 +
    wideGlow * vec3(.96, .022, .004) * 1.45
  ) * darkMask;

  return screen(base + halation);
}
`,
      },
    },
    camera: { from: [-0.8, 1.42, 6.8], at: [0.95, 1.58, -0.4], height: 2.35, width: 3.1 },
  },
});
