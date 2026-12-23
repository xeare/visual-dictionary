import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Ukiyo-e',
  summary: 'Flat woodblock colors, flowing ink outlines',
  meaning:
    'Traditional Japanese color woodblock prints with flowing ink outlines, flat muted mineral colors, soft wiped sky gradients, and textured paper. Shadows nearly vanish, keeping shapes decorative and flat like Hokusai or Hiroshige prints.',
  ask: 'Use an ukiyo-e woodblock print style: crisp 1 to 2 pixel dark ink outlines, flat muted mineral colors, hand-wiped indigo-to-cream sky gradients, and subtle paper woodgrain, avoiding 3D cast shadows or glossy highlights.',
  right: [
    'Flowing dark ink outlines around flat, muted mineral color blocks',
    'Soft hand-wiped sky and mountain gradients fading into warm paper',
    'Subtle woodgrain and paper fiber texture with almost no cast shadows',
  ],
  wrong: [
    'Pale bleeding washes with no crisp outlines (that is watercolor)',
    'Black and gray ink with no color (that is ink wash)',
    'Stark two-tone carved black ink with chisel cuts (that is woodcut)',
  ],
  searches:
    'japanese woodblock hokusai hiroshige edo print bokashi washi traditional okami mineral flat ukiyoe nishiki-e sumi indigo scroll eastern folk',
  confusedWith: ['watercolor', 'ink-wash', 'woodcut', 'art-nouveau', 'illuminated-manuscript'],
  order: 76,
  picture: {
    kind: 'scene',
    still: 0.5,
    camera: { from: [0.58, 1.52, 7.6], at: [-0.72, 1.72, -0.4], height: 3.55, width: 4.78 },
    setting: {
      sky: [0x58b3cf, 0xf6ecc9],
      fog: [60, 140],
      sunFrom: [5.4, 5.2, 4.4],
      sunColor: 0xfff3de,
      sun: 3.3,
      ambientColor: 0xdceeff,
      ambient: 0.9,
      ground: 1.0,
    },
    look: {
      // Uniform shadowless light lets the shader remap pure surface albedos into flat woodblock pigment plates.
      sun: 0,
      ambientColor: 0x9a8460,
      ambient: 3.2,
      effect: {
        depth: true,
        glsl: /* glsl */ `
const vec3 HEMI = vec3(0.323143, 0.230740, 0.116971) * (3.2 / 3.14159265);

float fbm(vec2 p) {
  return noise(p) * .56 + noise(p * 2.13 + 11.7) * .28 + noise(p * 4.57 + 29.3) * .16;
}

vec3 flatAlbedo(vec2 uv) {
  if (solid(uv) < 0.5) return vec3(0.94, 0.90, 0.80);
  vec3 alb = bright(uv) / HEMI;
  float peak = max(alb.r, max(alb.g, alb.b));
  if (peak > 1.0) alb /= peak;
  return clamp(screen(alb), 0.0, 1.0);
}

// Smoothly projects scene albedos into a traditional Edo mineral-pigment (nishiki-e) palette.
vec3 mineralPigment(vec3 alb, float dist, vec2 uv, vec2 p) {
  vec3 washiCream = vec3(0.942, 0.896, 0.790);

  // Subtle hand-wiped pigment unevenness from the baren rubbing pad.
  float baren = fbm(p * 5.2 + vec2(2.1, 7.3));

  // Gently mute and warm raw RGB toward handmade mineral pigments on aged paper.
  float lum = dot(alb, vec3(0.299, 0.587, 0.114));
  vec3 base = mix(vec3(lum), alb, 0.78);
  base = mix(base, base * vec3(1.02, 0.97, 0.88), 0.45);

  // Smooth material-plate weights by color proximity so each shape receives an authentic Edo mineral ink.
  float wCoat  = smoothstep(0.26, 0.06, length(alb - vec3(0.184, 0.333, 0.592)));
  float wLeaf1 = smoothstep(0.24, 0.05, length(alb - vec3(0.824, 0.314, 0.173)));
  float wLeaf2 = smoothstep(0.24, 0.05, length(alb - vec3(0.906, 0.498, 0.208)));
  float wLeaf3 = smoothstep(0.24, 0.05, length(alb - vec3(0.941, 0.659, 0.227)));
  float wScarf = smoothstep(0.26, 0.06, length(alb - vec3(1.000, 0.741, 0.180)));
  float wGrass = smoothstep(0.22, 0.05, length(alb - vec3(0.525, 0.663, 0.361)));
  float wHill1 = smoothstep(0.22, 0.05, length(alb - vec3(0.498, 0.682, 0.525)));
  float wHill2 = smoothstep(0.22, 0.05, length(alb - vec3(0.612, 0.765, 0.627)));
  float wPath  = smoothstep(0.22, 0.05, length(alb - vec3(0.851, 0.741, 0.525)));
  float wSkin  = smoothstep(0.20, 0.05, length(alb - vec3(0.965, 0.827, 0.651)));
  float wCap   = smoothstep(0.20, 0.05, length(alb - vec3(0.482, 0.282, 0.161)));
  float wCloud = smoothstep(0.14, 0.03, length(alb - vec3(1.000, 0.980, 0.941))) * step(10.0, dist);
  float wSteel = smoothstep(0.16, 0.04, length(alb - vec3(0.953, 0.973, 0.984))) * step(dist, 10.0);

  // Foreground mineral color plates: Prussian indigo, vermilion cinnabar, rust-ochre, sage moss, warm buff.
  vec3 cCoat  = vec3(0.165, 0.305, 0.468); // Ai-iro Prussian indigo tunic
  vec3 cLeaf1 = vec3(0.775, 0.255, 0.180); // Shu-iro vermilion autumn canopy
  vec3 cLeaf2 = vec3(0.835, 0.455, 0.215); // Persimmon rust-orange
  vec3 cLeaf3 = vec3(0.855, 0.625, 0.265); // Mineral yellow-ochre
  vec3 cScarf = vec3(0.865, 0.575, 0.210); // Warm gamboge-ochre scarf
  vec3 cGrass = vec3(0.465, 0.575, 0.385); // Flat muted moss-sage meadow
  vec3 cPath  = vec3(0.845, 0.762, 0.582); // Warm raw-washi ochre path
  vec3 cSkin  = vec3(0.922, 0.838, 0.702); // Warm gofun ivory
  vec3 cCap   = vec3(0.470, 0.292, 0.196); // Chestnut woodblock sepia
  vec3 cSteel = vec3(0.875, 0.872, 0.828); // Pale mica silver-ivory

  // Classic Hiroshige bokashi wipe on distant hills: rich mineral color at crests fading downward into cream mist.
  float ridgeWave = (fbm(vec2(p.x * 2.8 + 1.4, p.y * 4.5)) - 0.5) * 0.032;
  float h1Band = smoothstep(0.32, 0.52, uv.y + ridgeWave);
  vec3 cHill1 = mix(vec3(0.770, 0.798, 0.675), vec3(0.305, 0.488, 0.415), h1Band);

  float h2Band = smoothstep(0.38, 0.62, uv.y + ridgeWave);
  vec3 cHill2 = mix(vec3(0.875, 0.852, 0.752), vec3(0.245, 0.405, 0.530), h2Band);

  // Stylized warm cream clouds with a faint underside buff tint.
  float cloudUnder = smoothstep(0.90, 0.78, uv.y + ridgeWave * 0.5);
  vec3 cCloud = mix(vec3(0.968, 0.938, 0.855), vec3(0.892, 0.848, 0.748), cloudUnder * 0.42);

  vec3 col = base;
  col = mix(col, cCoat,  wCoat);
  col = mix(col, cLeaf1, wLeaf1);
  col = mix(col, cLeaf2, wLeaf2);
  col = mix(col, cLeaf3, wLeaf3);
  col = mix(col, cScarf, wScarf);
  col = mix(col, cGrass, wGrass);
  col = mix(col, cHill1, wHill1);
  col = mix(col, cHill2, wHill2);
  col = mix(col, cPath,  wPath);
  col = mix(col, cSkin,  wSkin);
  col = mix(col, cCap,   wCap);
  col = mix(col, cCloud, wCloud);
  col = mix(col, cSteel, wSteel);

  // Gentle grass-to-horizon bokashi lightening so ground recedes decoratively with zero 3D shadows.
  float groundMist = wGrass * smoothstep(7.2, 16.5, dist) * 0.24;
  col = mix(col, washiCream, groundMist);

  // Faint hand-rubbed baren ink density modulation.
  col = mix(col, washiCream, (1.0 - baren) * 0.052);
  return col;
}

// Hand-wiped Edo bokashi sky: deep Prussian indigo top -> warm cream washi -> soft vermilion horizon glow.
vec3 bokashiSky(vec2 uv, vec2 p) {
  float wipeNoise = (fbm(vec2(p.x * 2.1 + 0.7, p.y * 5.0)) - 0.5) * 0.034;
  float streak = (noise(vec2(p.x * 4.5, p.y * 44.0 + noise(p * 3.0) * 1.4)) - 0.5) * 0.016;
  float y = uv.y + wipeNoise + streak;

  vec3 prussianDeep  = vec3(0.110, 0.240, 0.440); // Bero-ai Prussian indigo top
  vec3 prussianMid   = vec3(0.285, 0.465, 0.620); // Wiped indigo transition
  vec3 washiPaper    = vec3(0.946, 0.902, 0.798); // Warm aged washi sky center
  vec3 vermilionGlow = vec3(0.895, 0.545, 0.385); // Warm shu-iro sunset horizon bokashi

  // Upper Prussian indigo bokashi band descending smoothly into warm bare paper.
  float topWipe  = smoothstep(0.69, 0.94, y);
  float deepBand = smoothstep(0.81, 0.98, y);
  vec3 sky = mix(washiPaper, prussianMid, topWipe);
  sky = mix(sky, prussianDeep, deepBand);

  // Warm vermilion-apricot horizon bokashi glowing right behind the distant hills.
  float horWipe = (1.0 - smoothstep(0.50, 0.73, y)) * smoothstep(0.32, 0.52, y);
  sky = mix(sky, vermilionGlow, horWipe * 0.62);

  return sky;
}

vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  vec2 halfSize = vec2(aspect * 0.5, 0.5);
  vec2 gp = p - halfSize;

  // Delicate organic woodblock carving wobble so contours feel hand-cut rather than rigid vectors.
  vec2 jitter = (vec2(fbm(p * 14.0 + 1.9), fbm(p * 14.0 + 23.4)) - 0.5) * 0.0013;
  vec2 cuv = clamp(uv + jitter, vec2(0.001), vec2(0.999));

  float s0 = solid(cuv);
  float d0 = distanceAt(cuv);
  vec3 alb0 = flatAlbedo(cuv);

  // Fill color: hand-wiped bokashi sky or flat mineral-pigment woodblock plate.
  vec3 fillCol = s0 > 0.5 ? mineralPigment(alb0, d0, cuv, p) : bokashiSky(cuv, p);

  // Flowing, hand-tapered calligraphic sumi-ink key block (omohan):
  // Stronger on foreground fighter & autumn tree, more delicate on distant hills & clouds.
  float isCloud = step(10.0, d0) * smoothstep(0.14, 0.04, length(alb0 - vec3(1.000, 0.980, 0.941)));
  float fgWeight = smoothstep(13.5, 8.8, d0) * (1.0 - isCloud);

  // First probe edge direction so brush nib swells subtly on undersides and sweeps thinner on top edges.
  vec2 probeR = vec2(0.0032 / aspect, 0.0032);
  float dL = distanceAt(clamp(cuv - vec2(probeR.x, 0.0), vec2(0.001), vec2(0.999)));
  float dR = distanceAt(clamp(cuv + vec2(probeR.x, 0.0), vec2(0.001), vec2(0.999)));
  float dD = distanceAt(clamp(cuv - vec2(0.0, probeR.y), vec2(0.001), vec2(0.999)));
  float dU = distanceAt(clamp(cuv + vec2(0.0, probeR.y), vec2(0.001), vec2(0.999)));
  vec2 grad = vec2(log(max(dR, 0.5)) - log(max(dL, 0.5)), log(max(dU, 0.5)) - log(max(dD, 0.5)));
  vec2 edgeDir = length(grad) > 0.004 ? normalize(grad) : vec2(0.0, 1.0);
  float nibBias = 0.78 + 0.44 * abs(dot(edgeDir, normalize(vec2(0.55, 0.83))));
  float flowTaper = 0.76 + 0.48 * fbm(p * 6.2 + vec2(4.2, 9.1));

  // Resolution-adaptive crisp ink width: confident foreground lines, graceful slender distant lines.
  float px = max(0.0020, texel.y * 1.15);
  float lineScale = mix(0.76, 1.28, fgWeight) * mix(1.0, 0.72, isCloud);
  float r = px * lineScale * nibBias * flowTaper;
  vec2 rad = vec2(r / aspect, r);

  float inv0 = 1.0 / max(d0, 0.5);
  float edgeSum = 0.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.392699;
    vec2 o = vec2(cos(a), sin(a)) * rad;
    vec2 u1 = clamp(cuv + o, vec2(0.001), vec2(0.999));
    vec2 u2 = clamp(cuv - o, vec2(0.001), vec2(0.999));

    float s1 = solid(u1);
    float s2 = solid(u2);
    float sil = max(abs(s1 - s2), max(abs(s0 - s1), abs(s0 - s2)));

    vec3 c1 = flatAlbedo(u1);
    vec3 c2 = flatAlbedo(u2);
    float colDiff = max(length(c1 - c2), max(length(alb0 - c1), length(alb0 - c2)));
    float colEdge = smoothstep(0.075, 0.165, colDiff) * step(0.5, min(s1, s2));

    // Depth occlusion & fold crease (1/depth is linear on receding flat ground so grass stays clean).
    float d1 = distanceAt(u1);
    float d2 = distanceAt(u2);
    float lap = d0 * abs((1.0 / max(d1, 0.5)) + (1.0 / max(d2, 0.5)) - 2.0 * inv0);
    float depthEdge = smoothstep(0.012, 0.036, lap) * step(0.5, s0) * step(0.5, min(s1, s2));

    edgeSum += max(max(sil, colEdge), depthEdge);
  }

  float contour = smoothstep(0.10, 0.52, edgeSum / 8.0);
  // Keep fighter's black eyes solid sumi ink.
  float eyeInk = step(0.5, s0) * smoothstep(0.16, 0.09, length(alb0));

  float lineStrength = mix(0.84, 1.0, fgWeight) * mix(1.0, 0.78, isCloud);
  float inkMask = clamp(max(contour * lineStrength, eyeInk), 0.0, 1.0);

  // Warm charcoal sumi ink (#1a1614), sitting naturally inside the paper grain.
  vec3 sumiInk = vec3(0.105, 0.090, 0.080) * (0.94 + 0.12 * noise(p * 110.0));
  vec3 printCol = mix(fillCol, sumiInk, inkMask);

  // Subtle organic cherrywood plank grain + fibrous kozo washi paper tooth pressed across the flat ink blocks.
  float woodGrain = noise(vec2(p.x * 13.0, p.y * 155.0 + noise(p * 5.5) * 2.4));
  float woodFine  = noise(vec2(p.x * 32.0, p.y * 290.0 + noise(p * 9.0) * 1.4));
  float kozoFiber = noise(p * 215.0) * 0.55 + noise(vec2(p.x * 180.0, p.y * 28.0 + noise(p * 12.0) * 2.0)) * 0.45;

  float grainMod = (woodGrain * 0.65 + woodFine * 0.35 - 0.5) * 0.082 + (kozoFiber - 0.5) * 0.048;
  printCol *= (1.0 + grainMod);

  vec3 washiBase = vec3(0.946, 0.900, 0.794) * (0.965 + 0.045 * fbm(p * 4.2) + (kozoFiber - 0.5) * 0.04);
  printCol = mix(printCol, washiBase, smoothstep(0.73, 0.96, woodGrain) * 0.068);

  // Delicate Edo woodblock print margin border (crisp thin sumi frame inside narrow aged washi edge).
  vec2 edgeDist = halfSize - abs(gp);
  float borderWave = (fbm(p * 20.0 + 3.7) - 0.5) * 0.0020;
  float minEdge = min(edgeDist.x, edgeDist.y) + borderWave;
  float insidePrint = smoothstep(0.015, 0.0175, minEdge);
  float thinFrame = smoothstep(0.015, 0.0175, minEdge) * (1.0 - smoothstep(0.0205, 0.0230, minEdge));

  vec3 finalCol = mix(washiBase, printCol, insidePrint);
  finalCol = mix(finalCol, sumiInk, thinFrame * 0.92);
  return clamp(finalCol, 0.0, 1.0);
}
`,
      },
    },
  },
});
