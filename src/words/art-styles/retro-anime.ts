import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Retro anime',
  summary: 'Softly glowing cel art on film',
  meaning:
    'The look of 1980s and 1990s hand-painted cel animation shot on 35mm film. Crisp dark ink lines and stepped shadows sit beneath soft warm glow around highlights, muted nostalgic colors with lifted shadows, and fine moving film grain.',
  ask: 'Use a 90s retro anime style: stepped cel shading with dark-brown outlines, soft warm highlight halation, lifted shadows, muted vintage colors, and fine 35mm film grain, never harsh digital blacks or razor-sharp edges.',
  right: [
    'Crisp dark ink outlines and stepped cel shadows under a soft warm glow',
    'Muted nostalgic colors with slightly lifted milky shadows and fine film grain',
    'Gentle optical softness where bright sky and highlights bleed softly over dark edges',
  ],
  wrong: [
    'Razor-sharp digital cel shading with pure black shadows and no glow (that is cel shading)',
    'Bright neon halos on a clean 3D render with no ink lines (that is bloom)',
    'Only speckle noise or a color tint without cel outlines and warm halation (that is film grain or color grading)',
  ],
  searches:
    '90s 80s ova cel evangelion bebop akira ghibli vintage analog halation nostalgic anime retro hand painted 35mm film vhs dreamy classic japanese warm soft',
  confusedWith: ['bloom', 'film-grain', 'color-grading'],
  order: 15,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x39327f, 0xff9a5e],
      fog: [18, 56],
      sunFrom: [5.8, 3.0, 3.6],
      sun: 3.6,
      sunColor: 0xffe0ad,
      ambient: 0.68,
      ambientColor: 0x7ca6dc,
      ground: 0.6,
      backlight: 0.12,
    },
    look: {
      surface: 'toon',
      outline: 0.025,
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  // Subtle 35mm animation-stand optical softness and faint lateral red/blue lens fringe
  vec2 px = texel * 1.15;
  vec2 chroma = vec2(px.x * 1.4, 0.);
  vec3 center = vec3(scene(uv + chroma).r, scene(uv).g, scene(uv - chroma).b);
  vec3 soft = (
    scene(uv + vec2( px.x,  px.y)) +
    scene(uv + vec2(-px.x,  px.y)) +
    scene(uv + vec2( px.x, -px.y)) +
    scene(uv + vec2(-px.x, -px.y))
  ) * .25;
  vec3 col = mix(center, soft, .24);

  // Warm 1990s analog film halation spilling gently off sunlit highlights, clouds, and horizon
  vec3 halo = vec3(0.);
  float total = 0.;
  float turn = hash(floor(even(uv) * 560.)) * 6.28318;
  for (int i = 0; i < 64; i++) {
    float along = (float(i) + .5) / 64.;
    float angle = float(i) * 2.39996 + turn;
    float radius = pow(along, .62) * .068;
    vec2 at = clamp(uv + vec2(cos(angle) / aspect, sin(angle)) * radius, .001, .999);
    vec3 s = scene(at);
    float lum = dot(s, vec3(.299, .587, .114));
    float hi = smoothstep(.46, 1.05, lum);
    float w = exp(-along * 2.25);
    halo += s * hi * w;
    total += w;
  }
  // Signature warm amber-rose emulsion halation glow
  col += (halo / total) * vec3(1.34, .85, .68) * .96;

  // Classic 1980s-90s 35mm anime film print curve:
  // lifted milky shadows, deep nostalgic teal-slate cools, warm amber-cream highlights
  vec3 c = screen(col);
  float luma = dot(c, vec3(.299, .587, .114));
  c = mix(vec3(luma), c, .88);

  vec3 shadowTone = c * vec3(.72, .96, 1.08) + vec3(.034, .048, .062);
  vec3 midTone = c * vec3(1.00, .98, .95) + vec3(.014, .012, .010);
  vec3 highTone = c * vec3(1.11, .98, .84) + vec3(.024, .010, -.008);
  c = mix(shadowTone, midTone, smoothstep(.04, .46, luma));
  c = mix(c, highTone, smoothstep(.42, .92, luma));
  c = c / (vec3(1.) + max(c - .78, 0.) * .38);

  // Subtle 35mm optical lens corner falloff
  vec2 centered = (uv - .5) * vec2(aspect, 1.);
  c *= 1. - dot(centered, centered) * .18;

  // Fine organic 35mm film grain (24 fps, stronger in shadows and midtones)
  vec2 g = even(uv) * 350. + floor(time * 24.) * 11.7;
  float grain = hash(floor(g)) * .58 + noise(g * .68) * .58 - .58;
  c += vec3(grain * 1.05, grain, grain * .92) * .065 * (1. - .52 * luma);

  return clamp(c, 0., 1.);
}
`,
      },
    },
    camera: { from: [0.5, 0.55, 6], at: [0.4, 1.72, 0], height: 2.75, width: 3.4 },
  },
});
