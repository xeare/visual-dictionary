import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Impasto',
  summary: 'Thick paint ridges catching light',
  meaning:
    'Paint is laid on so thickly with a brush or palette knife that the raised ridges stand off the canvas. Side lighting catches glossy highlights along every thick stroke and casts tiny shadows beside them.',
  ask: 'Use an impasto oil-painting style: build forms from thick directional brush and palette-knife strokes with raised 3D paint ridges, glossy highlights, and relief micro-shadows, not flat smooth brushwork or soft blur.',
  right: [
    'Raised paint ridges and bristle grooves with visible thickness',
    'Glossy highlights on one side of each stroke and tiny shadows on the other',
    'Bold directional oil strokes across both subject and background',
  ],
  wrong: [
    'Flat soft brushed patches with no raised paint height (that is painterly)',
    'Matte painted 3D surfaces without glossy canvas ridges (that is hand-painted 3D)',
    'Small surface bumps on one object instead of thick paint over the whole picture (that is a normal map)',
  ],
  searches:
    'oil painting thick paint van gogh brushstrokes palette knife textured canvas disco elysium heavy ridges glossy acrylic sculpted relief chunky dabs',
  confusedWith: ['painterly', 'hand-painted-3d', 'normal-map', 'gouache'],
  order: 67,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x1f6d78, 0xe8b96a],
      fog: [24, 65],
      sunFrom: [4.8, 4.2, 3.8],
      sunColor: 0xffe4ad,
      sun: 3.15,
      ambientColor: 0x4f849c,
      ambient: 0.72,
      ground: 0.85,
    },
    camera: { from: [1.05, 1.15, 5.45], at: [0.08, 1.24, 0], height: 1.62, width: 1.85 },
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

// Swirling oil-painting flow field: follows 3D contours on the fighter, Van Gogh currents in sky and hills.
vec2 paintFlow(vec2 uv, vec2 p, float isObj) {
  vec2 stepX = vec2(.008 / aspect, 0.);
  vec2 stepY = vec2(0., .008);
  float jxx = 0., jxy = 0., jyy = 0.;
  for (int k = 0; k < 5; k++) {
    vec2 off = k == 0 ? vec2(0.) :
               k == 1 ? vec2(.013 / aspect, 0.) :
               k == 2 ? vec2(-.013 / aspect, 0.) :
               k == 3 ? vec2(0., .013) : vec2(0., -.013);
    vec2 u = clamp(uv + off, vec2(.004), vec2(.996));
    float gx = luma(screen(scene(u + stepX))) - luma(screen(scene(u - stepX)));
    float gy = luma(screen(scene(u + stepY))) - luma(screen(scene(u - stepY)));
    if (isObj > .5) {
      float dC = max(distanceAt(u), 1.);
      gx += clamp((distanceAt(u + stepX) - distanceAt(u - stepX)) / dC, -.16, .16) * .75;
      gy += clamp((distanceAt(u + stepY) - distanceAt(u - stepY)) / dC, -.16, .16) * .75;
    }
    float w = k == 0 ? 2. : 1.;
    jxx += gx * gx * w;
    jxy += gx * gy * w;
    jyy += gy * gy * w;
  }
  float energy = sqrt((jxx - jyy) * (jxx - jyy) + 4. * jxy * jxy);
  float gradAng = .5 * atan(2. * jxy, jxx - jyy);
  vec2 formT = vec2(-sin(gradAng), cos(gradAng));

  // Expressive swirling background brushwork (Van Gogh sky & rolling hill currents).
  float swirlAng = (noise(p * 2.4 + vec2(1.7, 3.1)) - .5) * 1.45
                 + sin(p.x * 3.8 + p.y * 2.1) * .38
                 + .28;
  vec2 swirlT = vec2(cos(swirlAng), sin(swirlAng));

  float conf = smoothstep(.0006, .012, energy) * mix(.38, .92, isObj);
  if (dot(formT, swirlT) < 0.) formT = -formT;
  return normalize(mix(swirlT, formT, conf));
}

// Evaluates one layered thick oil-paint dab field at point p with fixed local tangent T and scale.
// Returns vec4(height, winningCenterUv.x, winningCenterUv.y, strokeSeed).
// Also outputs local coordinates of the winning dab (for bristle pigment streaking).
vec4 impastoField(
  vec2 p, vec2 T, float scale, float halfLen, float halfWid, float layerSeed,
  out vec2 outLocal, out float outLip
) {
  vec2 g = p * scale;
  vec2 base = floor(g);

  // Underlying woven canvas base height
  float weave = (sin(p.x * 290.) * sin(p.y * 290.)) * .018;
  float maxH = .08 + weave;
  vec2 bestCenter = g;
  float bestSeed = .5;
  vec2 bestLocal = vec2(0.);
  float bestLip = 0.;

  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 cell = base + vec2(float(i), float(j));
      vec2 rnd = hash2(cell + vec2(layerSeed * 13.7, layerSeed * 29.3));
      vec2 center = cell + .12 + .76 * rnd;

      float seed = hash(cell + vec2(layerSeed * 41.1 + 3.7, 19.2));
      float angJitter = (hash(cell + vec2(7.3, layerSeed * 17.9)) - .5) * .42;
      float ca = cos(angJitter), sa = sin(angJitter);
      vec2 tS = vec2(T.x * ca - T.y * sa, T.x * sa + T.y * ca);
      vec2 nS = vec2(-tS.y, tS.x);

      vec2 diff = g - center;
      float along = dot(diff, tS);
      float across = dot(diff, nS);

      // Gentle hand-painted curvature along the dab
      float curve = (hash(cell + vec2(53.1, 11.4 + layerSeed)) - .5) * .36;
      across += curve * along * along;

      // Per-stroke size variation
      float lenVar = halfLen * (.84 + .34 * rnd.x);
      float widVar = halfWid * (.84 + .32 * rnd.y);
      float u = along / lenVar;
      float v = across / widVar;

      // Ragged bristle end-tips + chunky rounded rectangular palette-knife/bristle dab shape
      float bristleTip = (sin(v * 17. + seed * 31.) * .5 + sin(v * 29. + seed * 19.) * .5) * .085;
      float absU = abs(u) + bristleTip * smoothstep(.45, 1.0, abs(u));
      float absV = abs(v);
      // Superellipse (squircle) footprint: bold thick brush dab with rounded corners
      float dShape = pow(pow(absU, 2.8) + pow(absV, 2.8), 1.0 / 2.8);
      if (dShape > 1.08) continue;

      // Crisp thick paint step-edge (steep physical wall of piled oil paint!)
      float wall = 1. - smoothstep(.76, 1.02, dShape);

      // Squeezed-out raised paint beads along both sides of the brush stroke
      float sideBead = exp(-pow((absV - .70) / .20, 2.0)) * smoothstep(1.02, .55, absU);
      // Thick piled-up paint ridge at the lift-off end of the stroke (palette knife / loaded brush ridge)
      float endSign = seed > .5 ? 1. : -1.;
      float endRidge = exp(-pow((u * endSign - .68) / .24, 2.0)) * smoothstep(1.02, .42, absV);

      // Deep parallel hog-bristle furrows carved along the stroke length
      float phase = seed * 43.0;
      float furrow = sin(v * 18.0 + phase) * .48
                   + sin(v * 31.0 + phase * 1.63 + u * 1.2) * .32
                   + sin(v * 49.0 + phase * 2.11) * .18;
      // Subtle wavy drag along the stroke length (palette-knife chatter)
      float drag = sin(u * 10.5 + seed * 19.0) * .10;

      // Physical paint thickness for this stroke (layered order so newer dabs sit physically on top!)
      float orderLift = .24 + .52 * seed;
      float body = .42 * (1. - .22 * v * v);
      float ridgeAmt = sideBead * .34 + endRidge * .38;
      float h = wall * (orderLift + body + ridgeAmt + furrow * .16 + drag);

      if (h > maxH) {
        maxH = h;
        bestCenter = center;
        bestSeed = seed;
        bestLocal = vec2(u, v);
        bestLip = clamp(ridgeAmt, 0., 1.);
      }
    }
  }

  outLocal = bestLocal;
  outLip = bestLip;
  vec2 bestUv = clamp(bestCenter / scale / vec2(aspect, 1.), vec2(.002), vec2(.998));
  return vec4(maxH, bestUv.x, bestUv.y, bestSeed);
}

// Combined two-scale physical impasto height (bold base oil dabs + thick overlapping accent palette dabs).
float totalHeight(vec2 p, vec2 T, float sBroad, float sAccent) {
  vec2 loc1, loc2;
  float lip1, lip2;
  vec4 b = impastoField(p, T, sBroad, .96, .58, 1.0, loc1, lip1);
  vec4 a = impastoField(p, T, sAccent, .92, .52, 4.7, loc2, lip2);
  // Top accent dabs physically sit above the underlayer where they have high seed/thickness
  float accentH = a.x * step(.46, a.w) * 1.12;
  return max(b.x, accentH);
}

// Safely sample scene color at a dab center without bleeding across depth/silhouette/eye boundaries.
vec3 safeDabColor(vec2 dabUv, vec2 uv, float sHere, float dHere, vec3 srgbHere) {
  float sC = solid(dabUv);
  float dC = distanceAt(dabUv);
  vec3 colC = scene(dabUv);
  vec3 srgbC = screen(colC);
  float dJump = abs(dC - dHere) / max(min(dC, dHere), 1.0);
  float lHere = luma(srgbHere);
  float lC = luma(srgbC);
  float darkCross = step(.18, abs(lC - lHere)) * step(min(lC, lHere), .24);
  float bad = step(.35, abs(sC - sHere))
            + step(.11, dJump)
            + darkCross
            + step(.46, length(srgbC - srgbHere));
  if (bad > .5) {
    // Pull halfway back toward uv if dab center crossed an edge, otherwise keep local color.
    vec2 midUv = mix(uv, dabUv, .35);
    float sM = solid(midUv);
    float dM = distanceAt(midUv);
    float dJumpM = abs(dM - dHere) / max(min(dM, dHere), 1.0);
    if (abs(sM - sHere) < .35 && dJumpM < .11) {
      return mix(srgbHere, screen(scene(midUv)), .65);
    }
    return srgbHere;
  }
  return srgbC;
}

vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  float sHere = solid(uv);
  float dHere = distanceAt(uv);
  vec3 srgbHere = screen(scene(uv));
  float lHere = luma(srgbHere);

  // Separate hero fighter (~5.5 units) from distant hills/sky for ideal stroke size.
  float fg = smoothstep(7.2, 6.0, dHere) * sHere;

  // Detect dark eyes so they stay crisp and recognizable beneath subtle glossy paint.
  float maxChan = max(srgbHere.r, max(srgbHere.g, srgbHere.b));
  float eyeNeutral = smoothstep(.11, .04, maxChan - min(srgbHere.r, min(srgbHere.g, srgbHere.b)));
  float eyeMask = smoothstep(.24, .14, maxChan) * eyeNeutral * fg;

  vec2 T = paintFlow(uv, p, sHere);

  // Bold chunky stroke scales: large sweeping Van Gogh strokes in sky/hills, sculpted oil dabs on fighter.
  float sBroad = mix(9.2, 15.2, fg);
  float sAccent = mix(15.0, 23.0, fg);

  vec2 loc1, loc2;
  float lip1, lip2;
  vec4 b = impastoField(p, T, sBroad, .96, .58, 1.0, loc1, lip1);
  vec4 a = impastoField(p, T, sAccent, .92, .52, 4.7, loc2, lip2);

  float accentActive = step(.46, a.w) * step(b.x, a.x * 1.12);
  float h0 = mix(b.x, a.x * 1.12, accentActive);
  vec2 dabUv = mix(b.yz, a.yz, accentActive);
  float strokeSeed = mix(b.w, a.w, accentActive);
  vec2 activeLocal = mix(loc1, loc2, accentActive);
  float activeLip = mix(lip1, lip2, accentActive);

  // Sample richly pigmented oil paint color from the winning dab center.
  vec3 col = safeDabColor(dabUv, uv, sHere, dHere, srgbHere);

  // Rich oil pigment mixing: warm/cool brush-load jitter + subtle unblended wet-in-wet bristle streaks.
  float lum = luma(col);
  col = mix(vec3(lum), col, 1.24);
  float bristleMix = sin(activeLocal.y * 19.0 + strokeSeed * 37.0) * .5 + .5;
  float tempShift = hash(vec2(strokeSeed * 83.1, strokeSeed * 29.7));
  vec3 warmPigment = col * vec3(1.07, 1.01, .91) + vec3(.02, .008, -.005);
  vec3 coolPigment = col * vec3(.93, .98, 1.08) + vec3(-.006, .004, .016);
  col = mix(coolPigment, warmPigment, mix(tempShift, bristleMix, .32));

  // Slight tonal variation per dab so neighboring oil strokes read distinctly.
  col *= .93 + .14 * hash(vec2(strokeSeed * 51.9, 11.3));

  // Keep dark eyes velvety deep oil paint with slight relief.
  col = mix(col, srgbHere * .95, eyeMask * .75);

  // --- PHYSICAL 3D PAINT RELIEF LIGHTING ---
  // Evaluate continuous paint height gradients using fixed T and scales (zero silhouette artifacts!).
  float eps = .0026;
  float hx = totalHeight(p + vec2(eps, 0.), T, sBroad, sAccent);
  float hy = totalHeight(p + vec2(0., eps), T, sBroad, sAccent);
  float dhdx = (hx - h0) / eps;
  float dhdy = (hy - h0) / eps;

  // Raking gallery directional light from upper-left grazing across the thick painted canvas!
  vec3 L = normalize(vec3(-.72, .56, .41));
  vec3 V = vec3(0., 0., 1.);
  vec3 H = normalize(L + V);

  float reliefScale = mix(.032, .014, eyeMask);
  vec3 N = normalize(vec3(-dhdx * reliefScale, -dhdy * reliefScale, 1.0));

  // Real raking relief micro-shadows: check if a taller paint ridge lies toward the light!
  vec2 lDir2 = normalize(L.xy);
  float hL1 = totalHeight(p + lDir2 * .0055, T, sBroad, sAccent);
  float hL2 = totalHeight(p + lDir2 * .0115, T, sBroad, sAccent);
  float occl = max(hL1 - h0, (hL2 - h0) * .72);
  float microShadow = smoothstep(.035, .24, occl) * (1. - eyeMask * .7);

  // Diffuse relief modulation relative to flat canvas
  float ndl = max(dot(N, L), 0.);
  float flatNdl = L.z;
  float slopeDelta = (ndl - flatNdl) / max(flatNdl, .1);

  // Warm sunlit slope lift, deep saturated shadow on facing-away paint cliffs
  vec3 litShift = slopeDelta > 0.
    ? mix(vec3(1.), vec3(1.24, 1.21, 1.13), clamp(slopeDelta * .78, 0., 1.))
    : mix(vec3(1.), vec3(.60, .59, .68), clamp(-slopeDelta * .88, 0., 1.));
  col *= litShift;

  // Apply crisp cast micro-shadow from raised neighboring paint ridges
  col *= mix(vec3(1.), vec3(.56, .55, .64), microShadow * .78);

  // Subtle ambient occlusion in the deep troughs between thick strokes
  float troughAO = smoothstep(.18, .58, h0);
  col *= .84 + .16 * troughAO;

  // Crisp glossy linseed-oil / varnish specular highlights along raised ridges & bristle crests!
  float ndh = max(dot(N, H), 0.);
  float specSharp = pow(ndh, 38.0) * .68;
  float specBroad = pow(ndh, 11.0) * .16;
  // Slightly stronger glint along the raised squeezed-out side lips & end ridges
  float lipBoost = 1.0 + activeLip * .45;
  float specMask = (1. - microShadow * .88) * (1. - eyeMask * .65);
  vec3 oilSpecColor = vec3(1.0, .97, .90);
  col += oilSpecColor * (specSharp + specBroad) * lipBoost * specMask;

  return clamp(col, 0., 1.);
}
`,
      },
    },
  },
});
