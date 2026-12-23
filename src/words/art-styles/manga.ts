import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Manga',
  summary: 'Black-and-white ink with screentone dots',
  meaning:
    'The crisp black-and-white look of Japanese comics. Clean pen outlines, pure white highlights, and solid black ink shadows pair with fine circular screentone dot sheets for smooth gray midtones and gradient skies.',
  ask: 'Use a black-and-white manga style: crisp pen outlines, pure white highlights, solid ink shadows, and fine 45-degree circular screentone dot sheets in 2 to 3 tones, with no color, hatching, or pixel dithering.',
  right: [
    'Crisp black pen outlines and clean internal feature lines',
    'Pure white highlights and bold solid ink-black shadows',
    'Fine 45-degree circular screentone dot sheets for gray midtones and skies',
  ],
  wrong: [
    'Parallel or crossed hand-drawn pen lines in shadows (that is hatching)',
    'Chunky low-res square pixel dithering (that is 1-bit)',
    'Empty outlines with no shadows or tones (that is line art)',
  ],
  searches:
    'screentone japanese comic berserk akira jujutsu kaisen black white ink shonen seinen tones monochrome g-pen panel bw graphic novel',
  confusedWith: ['hatching', '1-bit', 'line-art', 'film-noir'],
  order: 88,
  picture: {
    kind: 'scene',
    still: 0.5,
    camera: { from: [0.74, 0.9, 4.35], at: [0.12, 1.15, 0.05], height: 1.94, width: 2.38 },
    setting: {
      ambient: 0.36,
      sun: 4.5,
      sunFrom: [5.4, 4.2, 3.1],
      sky: [0x58a6d4, 0xf2f4f8],
      fog: [22, 65],
    },
    look: {
      outline: 0.028,
      effect: {
        depth: true,
        glsl: /* glsl */ `
float lumaOf(vec3 c) {
  return dot(c, vec3(.299, .587, .114));
}

vec3 chromaOf(vec3 c) {
  return c / (c.r + c.g + c.b + .08);
}

// Crisp G-pen internal ink linework: silhouette contours, 1/depth creases, and clean material seams.
float mangaPenLines(vec2 uv, float radius, float isObj) {
  float s0 = solid(uv);
  float d0 = distanceAt(uv);
  float inv0 = 1. / max(d0, .1);
  vec3 c0 = screen(scene(uv));
  vec3 ch0 = chromaOf(c0);

  float sil = 0.;
  float crease = 0.;
  float seam = 0.;

  for (int i = 0; i < 8; i++) {
    float a = float(i) * .392699;
    vec2 dir = vec2(cos(a) / aspect, sin(a)) * radius;
    vec2 p1 = clamp(uv + dir, vec2(.001), vec2(.999));
    vec2 p2 = clamp(uv - dir, vec2(.001), vec2(.999));

    float s1 = solid(p1);
    float s2 = solid(p2);
    sil = max(sil, max(abs(s1 - s2), max(abs(s0 - s1), abs(s0 - s2))));

    float d1 = distanceAt(p1);
    float d2 = distanceAt(p2);
    // Second difference of 1/depth stays zero on flat ground and spikes cleanly on real 3D folds and overlaps.
    float lap = d0 * abs((1. / max(d1, .1)) + (1. / max(d2, .1)) - 2. * inv0);
    crease = max(crease, lap * step(.5, s0) * step(.5, min(s1, s2)));

    vec3 c1 = screen(scene(p1));
    vec3 c2 = screen(scene(p2));
    float cd = max(length(chromaOf(c1) - ch0), length(chromaOf(c2) - ch0));
    seam = max(seam, cd * step(.5, s0) * step(.5, min(s1, s2)));
  }

  float fgWeight = smoothstep(10.5, 6.2, d0);
  float silEdge = smoothstep(.24, .62, sil);
  float creaseEdge = smoothstep(.020, .052, crease) * mix(.38, 1., fgWeight);
  // Keep material seams focused on the hero so distant ground/shadow borders stay clean.
  float seamEdge = smoothstep(.145, .28, seam) * fgWeight;
  return clamp(max(silEdge, max(creaseEdge, seamEdge)) * max(isObj, silEdge), 0., 1.);
}

// Fine 45-degree rotated circular Japanese screentone dot sheet (1 = ink dot, 0 = white paper).
float screentone(vec2 p, float freq, float radius) {
  if (radius <= .005) return 0.;
  vec2 g = mat2(.707107, -.707107, .707107, .707107) * p * freq;
  float dist = length(fract(g) - .5);
  float aa = max(texel.y * freq * .82, .052);
  return smoothstep(radius + aa, radius - aa, dist);
}

vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  vec2 halfSize = vec2(aspect * .5, .5);
  vec2 gp = p - halfSize;

  vec3 raw = screen(scene(uv));
  float lum = lumaOf(raw);
  float isObj = solid(uv);
  float dist = distanceAt(uv);
  float isFg = smoothstep(10.5, 6.2, dist) * isObj;
  float isHill = smoothstep(12.0, 17.5, dist) * isObj;

  // Detect the 3D ink outline shells already rendered by world.ts.
  float isMeshOutline = isObj * smoothstep(.125, .055, max(raw.r, max(raw.g, raw.b)));

  // ---- 1. Fine 45-degree adhesive screentone sheets (Delter / IC Screen style) ----
  // Sleek high-density dot pitch (~88 rows vertically) so it reads unmistakably as refined Japanese screentone.
  float toneFreq = 88.;

  // Sky: smooth vertical gradation screentone sheet fading cleanly to crisp white behind the fighter.
  float skyGrad = smoothstep(.42, .98, uv.y);
  float skyDotRadius = mix(0., .31, skyGrad);
  float skyTone = screentone(p, toneFreq, skyDotRadius) * (1. - isObj);

  // Foreground & world tones: 3 clean discrete adhesive tone-sheet densities + gleaming white + bold solid black ink.
  //   > 0.64 : pure gleaming white paper (sunlit face, gleaming sword blade, bright scarf top)
  //   0.44 - 0.64 : light screentone sheet (~18% coverage)
  //   0.26 - 0.44 : medium screentone sheet (~42% coverage)
  //   0.185 - 0.26 : dense screentone sheet (~68% coverage)
  //   < 0.185 : solid jet-black beta ink (eyes, cap underside, deep tunic/cap shadows, cast shadow cores)
  float dotRadius = 0.;
  if (lum < .64) dotRadius = .235;
  if (lum < .44) dotRadius = .365;
  if (lum < .26) dotRadius = .465;

  // Keep distant background hills in a calm uniform light screentone so the pure-white sword blade pops cleanly.
  dotRadius = mix(dotRadius, .215, isHill);

  float objTone = screentone(p, toneFreq, dotRadius) * isObj;

  // Bold solid jet-black beta ink fills in deepest shadows, eyes, and dark creases.
  float betaCut = mix(.145, .195, isFg);
  float solidBeta = smoothstep(betaCut + .016, betaCut - .016, lum) * isObj * (1. - isHill);

  // Pure gleaming white highlight knockout on sunlit peaks (sword blade, sunlit cheek, bright scarf).
  float whiteHighlight = smoothstep(.64, .69, lum) * isObj * (1. - isHill);
  float shadedInk = max(objTone, solidBeta) * (1. - whiteHighlight);

  // ---- 2. Razor-clean G-pen ink outlines & internal feature lines ----
  float penRadius = mix(.0017, .0025, smoothstep(.60, .20, lum));
  float penLines = mangaPenLines(uv, penRadius, isObj);
  float outlineInk = clamp(max(penLines, isMeshOutline), 0., 1.);

  // Combine screentone sky, object tone sheets, solid beta shadows, and crisp pen linework.
  float ink = max(max(skyTone, shadedInk), outlineInk);

  // ---- 3. Clean modern Japanese manga panel border (slim white gutter + razor-sharp black rule) ----
  vec2 edgeDist = halfSize - abs(gp);
  float minEdge = min(edgeDist.x, edgeDist.y);
  float insideArt = smoothstep(.018, .021, minEdge);
  float panelRule = smoothstep(.011, .014, minEdge) * (1. - insideArt);
  ink = max(ink * insideArt, panelRule);

  // Strictly clean crisp white manga paper (#fbfbf8) and jet-black ink (#0e0e11) — zero color, zero vintage tint.
  vec3 mangaPaper = vec3(.984, .984, .973);
  vec3 mangaInk = vec3(.055, .055, .067);
  return mix(mangaPaper, mangaInk, clamp(ink, 0., 1.));
}
`,
      },
    },
  },
});
