import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Comic book',
  summary: 'Bold ink, deep shadows, print dots',
  meaning:
    'The bold printed look of graphic novels and superhero comics. Thick black ink outlines, solid pitch-black shadow pools, angled halftone dots in midtones, and punchy saturated colors sit over subtle newsprint texture.',
  ask: 'Use a comic book style: thick black ink outlines, solid pitch-black shadow blocks, 45-degree Ben-Day halftone dots in midtones, punchy saturated colors, and slight print texture, not smooth shading or uniform dots everywhere.',
  right: [
    'Thick black ink outlines and crisp internal crease lines',
    'Deep solid-black ink shadow pools with angled Ben-Day dots along midtones',
    'Punchy saturated pop-art colors with subtle print paper grain and ink offset',
  ],
  wrong: [
    'Clean stepped anime bands without print dots or heavy black ink pools (that is cel shading)',
    'Uniform dot shading blanketing the whole frame without heavy ink blocks (that is halftone)',
    'Thin uniform outlines with completely flat shadowless fills (that is ligne claire)',
  ],
  searches:
    'spider-verse spiderverse borderlands graphic novel ben-day benday pop art superhero ink panel comics marvel dc inked cmyk print newsprint noir bold shadows',
  confusedWith: ['cel-shading', 'halftone', 'ligne-claire', 'pop-art'],
  order: 12,
  picture: {
    kind: 'scene',
    still: 0.5,
    camera: { from: [0.88, 0.68, 5.05], at: [0.16, 1.18, 0.05], height: 2.22, width: 2.7 },
    setting: {
      sky: [0x1c6fe0, 0xffe87a],
      fog: [22, 65],
      sunFrom: [5.4, 4.1, 2.5],
      sun: 4.1,
      sunColor: 0xfff3d6,
      ambient: 0.44,
      ambientColor: 0x9ac2ff,
      ground: 0.95,
    },
    look: {
      outline: 0.038,
      effect: {
        depth: true,
        glsl: /* glsl */ `
float fbm(vec2 p) {
  return noise(p) * .58 + noise(p * 2.13 + 7.4) * .28 + noise(p * 4.4 + 19.2) * .14;
}

float lumaOf(vec3 c) {
  return dot(c, vec3(.299, .587, .114));
}

// Perceptual brightness weighted toward max channel so saturated blue coats and brown caps stay vivid when sunlit.
float shadeVal(vec3 c) {
  return mix(lumaOf(c), max(c.r, max(c.g, c.b)), .74);
}

vec3 chromaOf(vec3 c) {
  return c / (c.r + c.g + c.b + .08);
}

// Internal comic-book ink linework: silhouette, crease, and material/color seams.
float inkLinework(vec2 uv, float radius, float isObj) {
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
    // 1/depth second difference is zero on flat receding ground, spiking only on real corners/occlusions.
    float lap = d0 * abs((1. / max(d1, .1)) + (1. / max(d2, .1)) - 2. * inv0);
    crease = max(crease, lap * step(.5, s0) * step(.5, min(s1, s2)));

    vec3 c1 = screen(scene(p1));
    vec3 c2 = screen(scene(p2));
    float cd = max(length(chromaOf(c1) - ch0), length(chromaOf(c2) - ch0));
    seam = max(seam, cd * step(.5, s0) * step(.5, min(s1, s2)));
  }

  float fgWeight = smoothstep(14., 7.5, d0);
  float silEdge = smoothstep(.22, .65, sil);
  float creaseEdge = smoothstep(.018, .052, crease) * mix(.45, 1., fgWeight);
  float seamEdge = smoothstep(.11, .26, seam) * mix(.35, 1., fgWeight);
  return clamp(max(silEdge, max(creaseEdge, seamEdge)) * max(isObj, silEdge), 0., 1.);
}

// Angled circular Ben-Day halftone dot screen (1 inside dot, 0 outside).
float benDayDot(vec2 p, float freq, float angle, float radius) {
  float ca = cos(angle), sa = sin(angle);
  vec2 g = mat2(ca, -sa, sa, ca) * p * freq;
  float dist = length(fract(g) - .5);
  return smoothstep(radius + .055, radius - .055, dist);
}

vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  vec2 halfSize = vec2(aspect * .5, .5);
  vec2 gp = p - halfSize;

  vec3 raw = screen(scene(uv));
  float isObj = solid(uv);
  float dist = distanceAt(uv);
  float isFg = smoothstep(12.5, 7.5, dist) * isObj;
  float isBgObj = isObj * (1. - isFg);
  // Distant clouds sit high and far away: keep them bright pop-art white/blue, never heavy black ink.
  float isCloud = isObj * smoothstep(14.5, 17.5, dist) * smoothstep(.62, .74, uv.y);

  // Subtle offset CMYK plate misregistration (magenta-red right/up, cyan left/down) along bright graphic edges.
  vec2 misreg = vec2(1. / aspect, 1.) * .0034;
  vec3 rawR = screen(scene(clamp(uv + misreg * vec2(1., .42), .001, .999)));
  vec3 rawB = screen(scene(clamp(uv - misreg * vec2(1., .32), .001, .999)));
  float edgeBoost = smoothstep(.18, .65, length(rawR - rawB));
  vec3 c = vec3(mix(raw.r, rawR.r, .35 + .45 * edgeBoost), raw.g, mix(raw.b, rawB.b, .35 + .45 * edgeBoost));

  float lum = lumaOf(raw);
  float val = shadeVal(raw);

  // Detect already-rendered 3D black ink outlines from world.ts (very dark low-chroma pixels).
  float isMeshOutline = isObj * smoothstep(.13, .06, max(raw.r, max(raw.g, raw.b)));

  // ---- 1. Punchy saturated pop-art comic print colors ----
  vec3 pop = mix(vec3(lum), c, 1.54);
  pop = clamp(pop, 0., 1.);

  // Step lit object surfaces into crisp graphic-novel color planes (bright highlight + solid vibrant midtone).
  float stepHi = smoothstep(.74, .82, val);
  float stepLit = smoothstep(.42, .49, val);
  vec3 comicFill = pop;
  comicFill = mix(comicFill * .92, clamp(comicFill * 1.15 + vec3(.03, .02, .01), 0., 1.), stepLit);
  comicFill = mix(comicFill, clamp(comicFill * 1.18 + vec3(.10, .08, .04), 0., 1.), stepHi * isFg);

  // Bright comic cloud coloring: clean warm-white tops with crisp sky-blue shaded undersides.
  vec3 cloudBase = mix(vec3(.68, .82, .98), vec3(.99, .97, .91), smoothstep(.46, .74, val));
  comicFill = mix(comicFill, cloudBase, isCloud);

  // Slight graphic depth lift on distant hills so foreground superhero pops cleanly.
  comicFill = mix(comicFill, comicFill * vec3(.94, 1.02, 1.05) + vec3(.02, .03, .04), isBgObj * (1. - isCloud) * .42);

  // ---- 2. Vivid comic-panel sky with angled pop-art Ben-Day dots ----
  vec3 skyPop = mix(vec3(lumaOf(raw)), raw, 1.48);
  skyPop = clamp(skyPop * vec3(1.05, 1.04, 1.08), 0., 1.);
  float skyDotSize = smoothstep(.24, .92, uv.y) * .32 + .07;
  float skyDots = benDayDot(p, 44., .52, skyDotSize);
  vec3 skyDotTint = mix(vec3(1.0, .92, .45), vec3(.10, .38, .96), smoothstep(.35, .80, uv.y));
  vec3 comicSky = mix(skyPop, mix(skyPop, skyDotTint, .38), skyDots);

  vec3 color = mix(comicSky, comicFill, isObj);

  // ---- 3. Angled 45-degree Ben-Day halftone dots bridging midtones into shadows ----
  // Lit sides of coat, cap, skin, and leaves stay clean vivid comic color; dots bridge ONLY midtone shadows!
  float shadowRamp = smoothstep(.48, .19, val);
  float dotZone = shadowRamp * mix(.60, 1., isFg) * isObj * (1. - isMeshOutline) * (1. - isCloud);
  float dotRadius = sqrt(clamp(dotZone, 0., 1.)) * .64;
  float shadowDots = benDayDot(p, 52., .7854, dotRadius) * smoothstep(.05, .16, dotZone);

  // Crisp cyan-blue Ben-Day dots on shaded cloud undersides instead of heavy black ink.
  float cloudShade = smoothstep(.68, .32, val) * isCloud * (1. - isMeshOutline);
  float cloudDots = benDayDot(p, 52., .7854, sqrt(cloudShade) * .56) * smoothstep(.06, .18, cloudShade);
  color = mix(color, vec3(.22, .46, .84), cloudDots * .68);

  // Deep comic-ink indigo-black dot color (multiplies crisply into the pop-art base color).
  vec3 inkBlack = vec3(.045, .040, .055);
  vec3 dotColor = mix(color * vec3(.20, .14, .32), inkBlack, .76);
  color = mix(color, dotColor, shadowDots * .94);

  // ---- 4. Heavy solid pitch-black comic ink shadow pools ("spotting blacks") ----
  // Deepest shadows collapse to crisp solid black ink with subtle hand-inked edge feathering.
  float inkJitter = (fbm(p * 34. + vec2(4.1, 9.7)) - .5) * .04;
  float blackCut = mix(.15, .24, isFg);
  float solidBlack = smoothstep(blackCut + .024, blackCut - .024, val + inkJitter) * isObj * (1. - isCloud);
  // Crisp directional ink hatch ticks right along the shadow-pool boundary (classic comic inker feathering).
  vec2 hatchP = mat2(.82, -.57, .57, .82) * p;
  float hatchWave = sin(hatchP.y * 285. + fbm(p * 18.) * 3.2);
  float featherBand = smoothstep(blackCut + .085, blackCut + .008, val) * (1. - solidBlack) * isFg * (1. - isCloud);
  float hatchTicks = smoothstep(.36, .74, hatchWave) * smoothstep(.22, .62, featherBand);
  float deepInk = max(solidBlack, hatchTicks * .88);

  color = mix(color, inkBlack, deepInk);

  // ---- 5. Crisp variable-weight internal comic ink lines + 3D silhouette outlines ----
  // Lines thicken subtly inside shadowed regions like a real brush-pen inker.
  float penRadius = mix(.0024, .0038, smoothstep(.62, .20, val));
  float innerLines = inkLinework(uv, penRadius, isObj);
  float allInk = clamp(max(innerLines, isMeshOutline), 0., 1.);
  color = mix(color, inkBlack, allInk);

  // ---- 6. Subtle warm uncoated comic-book newsprint paper grain ----
  float paperGrain = (noise(p * 260.) * .6 + noise(p * 95. + 13.7) * .4) - .5;
  float paperTint = 1. - allInk * .85 - deepInk * .75;
  color = clamp(color * vec3(1.015, 1.005, .972) + paperGrain * .036 * max(paperTint, .15), 0., 1.);

  // ---- 7. Clean crisp comic-book panel border (narrow off-white page gutter + sharp black ink frame) ----
  vec2 edgeDist = halfSize - abs(gp);
  float minEdge = min(edgeDist.x, edgeDist.y);
  float insideArt = smoothstep(.018, .021, minEdge);
  float borderFrame = smoothstep(.008, .011, minEdge) * (1. - insideArt);
  vec3 pageGutter = vec3(.968, .955, .915) + paperGrain * .02;
  color = mix(pageGutter, color, insideArt);
  color = mix(color, inkBlack, borderFrame);

  return clamp(color, 0., 1.);
}
`,
      },
    },
  },
});
