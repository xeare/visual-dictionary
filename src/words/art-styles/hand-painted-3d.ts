import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Hand-painted 3D',
  summary: 'Sculpted brushwork on 3D forms',
  meaning:
    '3D models are painted with visible flat-brush strokes, chiseled shadow planes, and rich color shifts in the shadows. Solid 3D forms read like living concept art instead of smooth plastic.',
  ask: 'Use a hand-painted 3D style: break smooth shading into crisp directional flat-brush planes with cool shadows, warm shadow edges, and selective crease accents, keeping forms solid without blur or uniform outlines.',
  right: [
    'Crisp directional brush strokes sculpted over solid 3D forms',
    'Cool-tinted shadow planes with warm color shifts along shadow edges',
    'Selective painted crease accents instead of heavy all-around ink lines',
  ],
  wrong: [
    'Soft blurry smudges that melt the outline (that is painterly)',
    'Pale watery washes fading into white paper (that is watercolor)',
    'Uniform black outlines over flat cartoon bands (that is cel shading)',
    'Smooth untextured plastic gradients with no visible brushwork',
  ],
  searches:
    'arcane dishonored fortiche concept art brushwork painted stylized gouache chiseled strokes warcraft textures illustrative living painting',
  confusedWith: ['painterly', 'watercolor', 'normal-map'],
  order: 65,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x1c2b56, 0x996d7a],
      fog: [24, 62],
      sunFrom: [5.2, 3.8, 3.6],
      sunColor: 0xffdaa2,
      sun: 3.65,
      ambientColor: 0x5c84c8,
      ambient: 0.78,
      ground: 0.72,
    },
    camera: { from: [1.35, 1.08, 5.65], at: [0.06, 1.26, 0], height: 1.56, width: 1.8 },
    look: {
      effect: {
        depth: true,
        glsl: /* glsl */ `
vec2 hash2(vec2 p) {
  return vec2(hash(p), hash(p + vec2(37.2, 17.9)));
}

float luma(vec3 c) {
  return dot(c, vec3(.299, .587, .114));
}

// Smoothed structure tensor tangent so flat-brush strokes wrap cleanly along 3D form contours.
vec2 flowTangent(vec2 uv, float isObj) {
  vec2 stepX = vec2(.007 / aspect, 0.);
  vec2 stepY = vec2(0., .007);
  float jxx = 0., jxy = 0., jyy = 0.;
  for (int k = 0; k < 5; k++) {
    vec2 off = k == 0 ? vec2(0.) :
               k == 1 ? vec2(.012 / aspect, 0.) :
               k == 2 ? vec2(-.012 / aspect, 0.) :
               k == 3 ? vec2(0., .012) : vec2(0., -.012);
    vec2 u = clamp(uv + off, vec2(.004), vec2(.996));
    float gx = luma(screen(scene(u + stepX))) - luma(screen(scene(u - stepX)));
    float gy = luma(screen(scene(u + stepY))) - luma(screen(scene(u - stepY)));
    if (isObj > .5) {
      float dC = max(distanceAt(u), 1.);
      gx += clamp((distanceAt(u + stepX) - distanceAt(u - stepX)) / dC, -.15, .15) * .65;
      gy += clamp((distanceAt(u + stepY) - distanceAt(u - stepY)) / dC, -.15, .15) * .65;
    }
    float w = k == 0 ? 2. : 1.;
    jxx += gx * gx * w;
    jxy += gx * gy * w;
    jyy += gy * gy * w;
  }
  float energy = sqrt((jxx - jyy) * (jxx - jyy) + 4. * jxy * jxy);
  float gradAng = .5 * atan(2. * jxy, jxx - jyy);
  vec2 formT = vec2(-sin(gradAng), cos(gradAng));
  vec2 sweepT = normalize(vec2(.82, .57));
  float conf = smoothstep(.0005, .010, energy);
  if (dot(formT, sweepT) < 0.) formT = -formT;
  return normalize(mix(sweepT, formT, conf));
}

// One layer of crisp, depth- and material-respecting oriented flat-brush strokes.
vec4 brushPass(
  vec2 uv, vec2 p, vec2 tangent, float scale, float aspectRatio,
  float sHere, float dHere, vec3 srgbHere,
  out vec2 outId, out float outEdge, out vec3 outSample
) {
  vec2 g = p * scale;
  vec2 base = floor(g);

  float bestScore = 1e9;
  float secondScore = 1e9;
  vec2 bestId = base;
  vec2 bestUv = uv;
  vec2 bestLocal = vec2(0.);
  vec3 bestCol = scene(uv);
  float lHere = luma(srgbHere);
  vec3 hueHere = srgbHere / max(lHere, .08);

  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 cell = base + vec2(float(i), float(j));
      vec2 rnd = hash2(cell + vec2(scale * .41, scale * 1.19));
      vec2 center = cell + .15 + .70 * rnd;
      vec2 cUv = clamp(center / scale / vec2(aspect, 1.), vec2(.002), vec2(.998));

      // Strict silhouette, depth, and material-boundary check so strokes stay painted ON each 3D part.
      float sC = solid(cUv);
      float dC = distanceAt(cUv);
      vec3 colC = scene(cUv);
      vec3 srgbC = screen(colC);
      float lC = luma(srgbC);
      vec3 hueC = srgbC / max(lC, .08);
      float dJump = abs(dC - dHere) / max(min(dC, dHere), 1.0);
      // Reject strokes crossing between different materials (e.g. skin vs eye, scarf vs coat, brim vs face).
      float hueDiff = length(hueC - hueHere) * smoothstep(.08, .22, min(lHere, lC));
      float darkCross = step(.20, abs(lC - lHere)) * step(min(lC, lHere), .26);
      float colJump = step(.36, length(srgbC - srgbHere));
      float invalid = step(.35, abs(sC - sHere))
                    + step(.11, dJump)
                    + step(.48, hueDiff)
                    + darkCross
                    + colJump;
      if (invalid > .5) continue;

      // Slight per-stroke hand angle variation (+/- 8 deg).
      float jitterAng = (hash(cell + vec2(19.4, 7.1)) - .5) * .28;
      float ca = cos(jitterAng), sa = sin(jitterAng);
      vec2 tS = vec2(tangent.x * ca - tangent.y * sa, tangent.x * sa + tangent.y * ca);
      vec2 nS = vec2(-tS.y, tS.x);

      vec2 diff = g - center;
      float along = dot(diff, tS);
      float across = dot(diff, nS);

      // Bold chiseled flat-brush rectangle with crisp corners and subtle end bristle fray.
      float fray = (noise(vec2(across * 9. + rnd.x * 31., rnd.y * 17.)) - .5) * .10;
      float chisel = max(abs(along) / aspectRatio + fray, abs(across) * 1.18);
      float boxMix = mix(length(vec2(along / aspectRatio, across * 1.18)), chisel, .84);
      float priority = (hash(cell + vec2(51.3, 11.7)) - .5) * .16;
      float score = boxMix + priority;

      if (score < bestScore) {
        secondScore = bestScore;
        bestScore = score;
        bestId = cell;
        bestUv = cUv;
        bestLocal = vec2(along, across);
        bestCol = colC;
      } else if (score < secondScore) {
        secondScore = score;
      }
    }
  }

  outId = bestId;
  outEdge = clamp(secondScore - bestScore, 0., 1.);
  outSample = bestCol;
  return vec4(bestUv, bestLocal);
}

// Warm-to-cool concept-art color alchemy: cool indigo shadows, warm terminator, luminous lit strokes.
vec3 paintGrade(vec3 linCol, float strokeSeed, float isObj, float fg) {
  vec3 c = screen(linCol);
  float lum = luma(c);

  // Sculpt smooth CGI gradients into bold painterly value planes (not 2-band cartoon cel).
  float steps = isObj > .5 ? 5.0 : 4.5;
  float steppedLum = (floor(lum * steps + .5) + .14 * (fract(lum * steps + .5) - .5)) / steps;
  float targetLum = mix(lum, steppedLum, isObj > .5 ? mix(.34, .56, fg) : .30);
  targetLum *= .92 + .16 * strokeSeed;
  c *= targetLum / max(lum, .001);

  float l2 = luma(c);
  c = mix(vec3(l2), c, isObj > .5 ? mix(1.16, 1.32, fg) : 1.14);

  if (isObj > .5) {
    // Cool indigo-violet pigment shift in shadow planes (strongest on hero 3D forms, gentle on ground).
    float shadowMask = 1. - smoothstep(.07, .42, l2);
    vec3 coolShadow = mix(c * vec3(.76, .85, 1.26), vec3(.11, .14, .30), .26);
    c = mix(c, coolShadow, shadowMask * mix(.34, .66, fg));

    // Signature warm burnt-sienna / ochre-coral glow along the light-to-shadow terminator.
    float termMask = smoothstep(.18, .40, l2) * (1. - smoothstep(.46, .74, l2));
    c = mix(c, c * vec3(1.18, .96, .78) + vec3(.05, .012, -.02), termMask * mix(.22, .54, fg));

    // Warm golden-ivory painted lift on brightly lit planes.
    float hiMask = smoothstep(.62, .93, l2);
    c = mix(c, c * vec3(1.07, 1.03, .91) + vec3(.032, .026, .005), hiMask * mix(.28, .56, fg));
  }

  // Per-stroke palette temperature jitter (warm vs cool brush load).
  float temp = hash(vec2(strokeSeed * 91.7, strokeSeed * 37.3 + 4.1));
  c *= mix(vec3(.94, .98, 1.06), vec3(1.06, 1.00, .93), temp);

  return clamp(c, 0., 1.);
}

vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  float sHere = solid(uv);
  float dHere = distanceAt(uv);
  vec3 rawHere = scene(uv);
  vec3 srgbHere = screen(rawHere);
  float lHere = luma(srgbHere);
  // Isolate hero fighter (~5.8 units away) cleanly from distant grass/hills (>7.3 units).
  float fg = smoothstep(7.2, 6.2, dHere) * sHere;
  float midTree = smoothstep(9.5, 7.6, dHere) * sHere;

  vec2 tangent = flowTangent(uv, sHere);

  // Pass 1: Bold sculpted flat-brush planes (big confident strokes readable even at card size!).
  float broadScale = mix(7.0, mix(11.5, 14.5, fg), sHere);
  vec2 bId;
  float bEdge;
  vec3 bRaw;
  vec4 bInfo = brushPass(uv, p, tangent, broadScale, 2.45, sHere, dHere, srgbHere, bId, bEdge, bRaw);
  float bSeed = hash(bId + vec2(3.1, 17.4));
  vec3 broadCol = paintGrade(bRaw, bSeed, sHere, max(fg, midTree * .55));

  // Pass 2: Medium overlapping sculpted strokes for directional brushwork detail & highlights.
  float fineScale = mix(12.5, mix(19.5, 25.5, fg), sHere);
  vec2 fId;
  float fEdge;
  vec3 fRaw;
  vec4 fInfo = brushPass(uv, p, tangent, fineScale, 2.65, sHere, dHere, srgbHere, fId, fEdge, fRaw);
  float fSeed = hash(fId + vec2(29.7, 5.3));
  vec3 fineCol = paintGrade(fRaw, fSeed, sHere, max(fg, midTree * .55));

  // Crisp overlapping layering (stepped so strokes sit solidly on top of one another, never fuzzy!).
  float finePatch = smoothstep(.32, .56, hash(fId + vec2(73.1, 11.9)));
  float finePresence = smoothstep(.04, .12, fEdge);
  float hiBoost = smoothstep(.60, .86, luma(fineCol)) * fg * .45;
  float layerMix = clamp((mix(.20, .66, fg) * finePatch + hiBoost) * finePresence, 0., .88);
  vec3 col = mix(broadCol, fineCol, layerMix);

  // Crisp loaded-gouache specular brush dabs on the brightest lit 3D planes (cap, cheek, scarf, sword).
  float specMask = smoothstep(.72, .90, luma(screen(fRaw))) * fg;
  float specStroke = smoothstep(.05, .15, fEdge) * smoothstep(.32, .72, fSeed);
  col = mix(col, min(col * 1.20 + vec3(.09, .075, .04), vec3(.99, .97, .91)), specMask * specStroke * .62);

  // Directional hog-bristle paint grooves aligned along each stroke's local frame.
  vec2 activeLocal = mix(bInfo.zw, fInfo.zw, step(.45, layerMix));
  float activeSeed = mix(bSeed, fSeed, step(.45, layerMix));
  float bristles = noise(vec2(activeLocal.x * 3.2 + activeSeed * 27.0, activeLocal.y * 28.0 + activeSeed * 13.0));
  float fineTooth = noise(p * 170.0);
  col *= .93 + .125 * bristles + .032 * (fineTooth - .5);

  // Subtle impasto paint ridge along crisp flat-brush stroke boundaries (suppressed inside dark eyes).
  float maxChan = max(srgbHere.r, max(srgbHere.g, srgbHere.b));
  float eyeNeutral = smoothstep(.10, .04, maxChan - min(srgbHere.r, min(srgbHere.g, srgbHere.b)));
  float eyeMask = smoothstep(.24, .14, maxChan) * eyeNeutral * fg;
  float activeEdge = min(bEdge, mix(1., fEdge, step(.45, layerMix)));
  float ridge = (1. - smoothstep(.0, .062, activeEdge)) * (1. - eyeMask);
  float ridgeLit = smoothstep(.34, .74, luma(col));
  col *= 1.0 + ridge * mix(-.11, .085, ridgeLit) * (.45 + .55 * fg);

  // Selective hand-brushed dark crease & shadow-side contour accents ONLY on hero geometry (never on grass!).
  vec2 dx = vec2(.0030 / aspect, 0.);
  vec2 dy = vec2(0., .0030);
  float dEdge = (abs(distanceAt(uv + dx) - distanceAt(uv - dx)) + abs(distanceAt(uv + dy) - distanceAt(uv - dy))) / max(dHere, 1.1);
  float lEdge = abs(luma(screen(scene(uv + dx))) - luma(screen(scene(uv - dx))))
              + abs(luma(screen(scene(uv + dy))) - luma(screen(scene(uv - dy))));
  float crease = smoothstep(.22, .56, lEdge * 1.05 + dEdge * 1.75) * fg * (1. - eyeMask);
  // Tapered & broken by brush texture, fading out on bright sunlit edges so it never reads as cartoon ink!
  float shadeGate = 1. - smoothstep(.30, .70, lHere);
  float brushBreak = smoothstep(.24, .70, noise(p * 24.0 + tangent * 3.5) * .62 + bristles * .38);
  float accent = crease * (.24 + .76 * shadeGate) * brushBreak * .76;
  vec3 creasePaint = vec3(.065, .055, .13);
  col = mix(col, creasePaint, accent);

  // Keep dark eyes crisp, velvety indigo-painted, with their natural painted highlight intact.
  vec3 eyeCol = vec3(.045, .042, .088) + vec3(.14, .13, .19) * smoothstep(.055, .135, lHere);
  col = mix(col, eyeCol * (.93 + .14 * bristles), eyeMask * .94);

  return clamp(col, 0., 1.);
}
`,
      },
    },
  },
});
