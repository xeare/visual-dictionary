import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Golden spiral',
  summary: 'Curves curl inward onto the subject',
  meaning:
    'Shapes, curves, or paths sweep around the frame along a tightening golden-ratio spiral that curls straight onto the focal subject. The eye follows the outer arc smoothly inward and lands right where it matters.',
  ask: 'Compose along a golden spiral: sweep clouds, shorelines, or paths around the outer frame in a tightening 1.618 ratio curve curling onto the focal subject, rather than flat horizontal strips.',
  right: [
    'Outer curves sweep smoothly around the frame toward the subject',
    'The spiral tightens directly onto the focal point',
    'Sky, water, and terrain share one flowing arc',
  ],
  wrong: [
    'Flat horizontal strips with no curve guiding the eye',
    'Subject placed off-center on a straight grid with no curl (that is rule of thirds)',
  ],
  searches:
    'golden ratio fibonacci phi spiral curl swirl flow eye focal natural curve composition shell wave nautilus framing sweep guide arc',
  confusedWith: ['rule-of-thirds', 'symmetry', 'radial-composition', 's-curve'],
  order: 7,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
// Golden-ratio logarithmic spiral constant: b = ln(phi) / (PI/2)
const float B_PHI = 0.30634896;

// Distance to a 2D line segment with parameter t along the segment
vec2 segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.);
  return vec2(length(pa - ba * h), h);
}

// Exact perpendicular distance to the clockwise golden spiral r(t) = r0 * exp(-b * t), t >= 0
float spiralDist(vec2 q, float r0, float a0, out float bestT) {
  float r = length(q);
  float ang = atan(q.y, q.x);
  float tBase = mod(a0 - ang, 2. * PI);
  float tIdeal = -log(max(r, 1e-4) / r0) / B_PHI;
  float k0 = floor((tIdeal - tBase) / (2. * PI) + .5);
  float dMin = 1e5;
  bestT = 0.;
  for (int i = -1; i <= 1; i++) {
    float tk = tBase + (k0 + float(i)) * 2. * PI;
    if (tk < 0.) continue;
    float rk = r0 * exp(-B_PHI * tk);
    float d = abs(r - rk) / sqrt(1. + B_PHI * B_PHI);
    if (d < dMin) {
      dMin = d;
      bestT = tk;
    }
  }
  return dMin;
}

// Draws the coastal lighthouse (identical proportions & palette in both without and with)
vec3 drawLighthouse(vec2 p, vec2 lanternPos, vec3 col) {
  vec2 q = p - (lanternPos - vec2(0., .155));

  // Tapered cylindrical tower body
  float tH = clamp(q.y / .145, 0., 1.);
  float halfW = mix(.043, .026, tH);
  float body = max(abs(q.x) - halfW, max(-q.y, q.y - .145));

  // Gallery deck, lantern glass chamber, conical roof & spire
  float deck = box(q - vec2(0., .148), vec2(.036, .007), .002);
  float lantern = box(q - vec2(0., .168), vec2(.022, .016), .003);
  vec2 rq = q - vec2(0., .183);
  float roofW = max(0., .031 * (1. - rq.y / .034));
  float roof = max(abs(rq.x) - roofW, max(-rq.y, rq.y - .034));
  float spire = box(q - vec2(0., .224), vec2(.003, .012), 0.);

  // Warm sunlit left side, cool navy-shaded right side
  float shade = smoothstep(.022, -.024, q.x);
  vec3 ivory = mix(vec3(.56, .62, .66), vec3(.97, .94, .86), shade);
  vec3 crimson = mix(vec3(.38, .10, .12), vec3(.80, .20, .18), shade);
  float stripe = step(.5, fract(tH * 2.5 + .15));
  vec3 towerCol = mix(ivory, crimson, stripe);
  vec3 darkTrim = mix(vec3(.07, .12, .16), vec3(.18, .24, .28), shade);

  col = mix(col, towerCol, smoothstep(.0035, -.0025, body));
  col = mix(col, darkTrim, smoothstep(.0035, -.0025, min(deck, min(roof, spire))));

  // Glowing golden lantern glass & warm radiant halo
  col = mix(col, vec3(1.50, 1.08, .44), smoothstep(.0035, -.0025, lantern));
  float glowR = length(p - lanternPos);
  col += vec3(.95, .68, .25) * exp(-glowR * 6.0) * .42;
  col += vec3(1.0, .88, .55) * exp(-glowR * 20.) * .50;
  return col;
}

vec3 picture(vec2 p) {
  // Shared coastal twilight-teal to warm ivory sky gradient
  float skyT = smoothstep(-.35, 1.0, p.y);
  vec3 skyLow = vec3(.86, .81, .69);
  vec3 skyMid = vec3(.21, .44, .52);
  vec3 skyTop = vec3(.05, .14, .23);
  vec3 c = mix(skyLow, skyMid, smoothstep(0., .50, skyT));
  c = mix(c, skyTop, smoothstep(.42, 1., skyT));

  // Shared coastal color palette
  vec3 cloudLit = vec3(.97, .94, .87);
  vec3 cloudShade = vec3(.52, .63, .67);
  vec3 farCliffCol = vec3(.16, .28, .35);
  vec3 cliffDark = vec3(.09, .15, .19);
  vec3 cliffLit = vec3(.25, .31, .29);
  vec3 seaDeep = vec3(.04, .16, .24);
  vec3 seaMid = vec3(.09, .33, .40);
  vec3 seaShallow = vec3(.22, .53, .55);
  vec3 foamCol = vec3(.96, .95, .89);
  vec3 sandCol = vec3(.78, .70, .54);
  vec3 sandShade = vec3(.50, .44, .36);

  // Focal eye of the golden spiral (matches classic golden-rectangle pole)
  vec2 eye = vec2(aspect * .38, -.14);
  float r0 = 1.92;
  float a0 = -2.62;

  if (on < .5) {
    // WITHOUT: flat disconnected horizontal strips with no sweeping flow
    // 1. Flat horizontal puffy cloud banks
    for (int i = 0; i < 2; i++) {
      float cy = i == 0 ? .73 : .47;
      float thick = i == 0 ? .075 : .052;
      float puff = .65 + .35 * sin(p.x * (5.2 + float(i) * 1.7) + float(i) * 2.1);
      float nCloud = fbm(vec2(p.x * 3.4 + float(i) * 5., p.y * 5.2));
      float h = thick * puff + .048 * (nCloud - .45);
      float dC = abs(p.y - cy) - h;
      float mask = smoothstep(.035, -.020, dC);
      float lit = smoothstep(-.07, .06, (p.y - cy) + .04 * (nCloud - .5));
      c = mix(c, mix(cloudShade, cloudLit, lit), mask * .90);
    }

    // 2. Flat horizontal distant headland strip
    float farH = .05 + .028 * (fbm(vec2(p.x * 2.6 + 3., 1.2)) - .5);
    c = mix(c, farCliffCol, smoothstep(.005, -.005, p.y - farH));

    // 3. Flat horizontal ocean strip
    float seaTop = -.05;
    if (p.y < seaTop) {
      float depthT = clamp((seaTop - p.y) / .56, 0., 1.);
      vec3 water = mix(seaDeep, seaMid, smoothstep(0., .70, depthT));
      water = mix(water, seaShallow, smoothstep(.60, 1., depthT));
      water += vec3(.03, .07, .07) * smoothstep(.45, .8, fbm(vec2(p.x * 6., p.y * 22.)));
      // Straight horizontal wave & foam lines
      float w1 = abs(p.y + .18 + .009 * sin(p.x * 5.2));
      float w2 = abs(p.y + .34 + .010 * cos(p.x * 4.6 + 1.));
      float w3 = abs(p.y + .49 + .009 * sin(p.x * 5.8 - 2.));
      float fTex = .65 + .35 * fbm(vec2(p.x * 12., p.y * 16.));
      float foamLines = smoothstep(.018, .003, min(w1, min(w2, w3))) * fTex;
      water = mix(water, foamCol, foamLines * .80);
      c = mix(c, water, smoothstep(.005, -.005, p.y - seaTop));
    }

    // 4. Flat horizontal rocky jetty under the lighthouse
    float jNoise = .016 * (fbm(p * 14.) - .5);
    float jetty = box(p - vec2(-.08, -.315), vec2(.34, .042), .016) + jNoise;
    if (jetty < .01) {
      float jTex = fbm(p * 16.);
      vec3 jCol = mix(cliffDark, cliffLit, smoothstep(-.35, -.27, p.y) * .65 + jTex * .35);
      c = mix(c, jCol, smoothstep(.005, -.004, jetty));
    }

    // 5. Flat horizontal sandy beach strip along the bottom
    float beachY = -.59 + .020 * (fbm(vec2(p.x * 4.0, 5.1)) - .5);
    if (p.y < beachY) {
      float bTex = fbm(vec2(p.x * 10., p.y * 14.));
      float bFoam = smoothstep(.036, .003, beachY - p.y) * (.7 + .3 * bTex);
      vec3 beach = mix(sandCol, sandShade, smoothstep(0., .42, beachY - p.y) * .8 + (1. - bTex) * .2);
      beach = mix(beach, foamCol, bFoam * .88);
      c = mix(c, beach, smoothstep(.005, -.005, p.y - beachY));
    }

    // 6. Same lighthouse placed flatly near center-left with nothing sweeping to it
    c = drawLighthouse(p, vec2(-.08, -.12), c);
  } else {
    // WITH: clouds, curling ocean wave, and sandy cove spit all sweep along a golden spiral
    vec2 q = p - eye;
    float r = length(q);
    float ang = atan(q.y, q.x);
    float tSpiral;
    float dSp = spiralDist(q, r0, a0, tSpiral);

    // 1. Billowing coastal clouds arching naturally along the upper golden spiral
    {
      float tUpper = mod(a0 - ang, 2. * PI);
      float rCloud = r0 * exp(-B_PHI * tUpper);
      float span = smoothstep(.45, 1.10, tUpper) * smoothstep(3.75, 2.70, tUpper);
      float n1 = fbm(vec2(tUpper * 3.8 + 1.2, r * 5.0));
      float n2 = fbm(vec2(tUpper * 8.5, r * 10.5));
      float puff = .68 + .32 * sin(tUpper * 7.5 - .8) + .22 * cos(tUpper * 13.0);
      float halfW = mix(.135, .055, smoothstep(.8, 3.3, tUpper)) * puff;
      float radial = r - (rCloud + .02 + .075 * (n1 - .45) + .025 * (n2 - .5));
      float dC = abs(radial) - halfW;
      float mask = smoothstep(.055, -.025, dC) * span;
      float lit = smoothstep(-.10, .09, radial + .05 * (n1 - .5));
      c = mix(c, mix(cloudShade, cloudLit, lit), mask * .92);

      // Softer inner cloud wisp echoing the spiral arch
      float rWisp = rCloud * .77;
      float span2 = smoothstep(.85, 1.55, tUpper) * smoothstep(3.25, 2.35, tUpper);
      float dW = abs(r - (rWisp + .05 * (n1 - .5))) - .042 * (.65 + .35 * sin(tUpper * 9. + 1.));
      float mask2 = smoothstep(.045, -.018, dW) * span2;
      c = mix(c, mix(cloudShade, cloudLit, smoothstep(-.05, .05, r - rWisp)), mask2 * .58);
    }

    // 2. Distant misty headland sweeping down from the left toward the bay
    float farBay = -.05 + .30 * smoothstep(.20, -1.45, p.x) + .045 * (fbm(vec2(p.x * 2.5 + 2.1, 1.7)) - .5);
    c = mix(c, farCliffCol, smoothstep(.005, -.005, p.y - farBay));

    // 3. Open coastal bay (ocean fills below horizon y = -0.05)
    float horizonY = -.05;
    float inSea = smoothstep(.005, -.005, p.y - horizonY);
    if (inSea > 0.) {
      float swirlT = clamp(r / 1.75, 0., 1.);
      vec3 water = mix(seaShallow, seaMid, smoothstep(.12, .52, swirlT));
      water = mix(water, seaDeep, smoothstep(.42, .95, swirlT));

      // Gentle spiral current ripples curving inward around the bay
      float swell = log(max(r, .04) / r0) / (-B_PHI) - (a0 - ang);
      float rip = .5 + .5 * sin(swell * 4.2 + fbm(p * 6.) * 2.4);
      water += vec3(.04, .09, .09) * rip * smoothstep(.95, .12, swirlT);

      // Sweeping turquoise wave swell and broken ivory foam crest curling along the spiral in the ocean
      float wTex = fbm(vec2(tSpiral * 5.2, r * 11.));
      float wOff = r - r0 * exp(-B_PHI * tSpiral) + .035 * (wTex - .5);

      // Outer ocean wave sweeping from bottom-left up toward the left bay (t in [0.0, 0.95])
      // and inner curling cove wave wrapping around the bay into the lighthouse (t in [4.2, 7.8])
      float outerWaveSpan = smoothstep(-.1, .2, tSpiral) * smoothstep(1.05, .55, tSpiral);
      float innerWaveSpan = smoothstep(4.0, 4.9, tSpiral) * smoothstep(8.2, 6.6, tSpiral);
      float waveSpan = max(outerWaveSpan, innerWaveSpan);

      float waveW = mix(.22, .055, smoothstep(.3, 6.5, tSpiral));
      float waveFace = smoothstep(waveW, 0., wOff) * smoothstep(-waveW * .35, 0., wOff);
      water = mix(water, mix(seaDeep, seaShallow * 1.15, smoothstep(waveW, -.02, wOff)), waveFace * waveSpan * .75);

      float foamThick = mix(.052, .016, smoothstep(.3, 7.0, tSpiral));
      float foam = smoothstep(foamThick, foamThick * .15, abs(wOff)) * (.58 + .42 * wTex);
      water = mix(water, foamCol, foam * waveSpan * .92);

      // Secondary graceful foam ribbon sweeping across the open lower-center bay toward the cove
      float bayArcDist = abs(length(p - vec2(.24, .34)) - 1.12 + .035 * (fbm(p * 7.) - .5));
      float bayArcSpan = smoothstep(-1.15, -.45, p.x) * smoothstep(.85, .15, p.x) * smoothstep(-.20, -.52, p.y);
      water = mix(water, foamCol, smoothstep(.024, .003, bayArcDist) * bayArcSpan * (.55 + .45 * wTex) * .78);

      c = mix(c, water, inSea);
    }

    // 4. Sweeping curving sandy cove beach & rocky headland curling from right/bottom-right into the lighthouse
    {
      vec2 basePos = eye - vec2(0., .155);
      // Smooth curved peninsula sweeping along the bottom-right cove arc up to the lighthouse promontory
      // Analytical smooth curve: x(u), y(u) sampled smoothly with 6 segments for C1 curvature
      float spit = 1e5;
      float pathD = 1e5;
      vec2 prev = vec2(aspect + .22, -.44);
      float prevR = .34;
      for (int i = 1; i <= 6; i++) {
        float u = float(i) / 6.;
        // Smooth spiral-aligned arc from right edge -> bottom-right -> curling up-left to lighthouse base
        float angArc = mix(-.38, -2.55, u);
        float radArc = mix(1.08, .12, pow(u, .88));
        vec2 curr = basePos + vec2(.12, .12) + vec2(cos(angArc), sin(angArc) * .72) * radArc;
        if (i == 6) curr = basePos - vec2(0., .03);
        float currR = mix(.34, .095, pow(u, .82));
        vec2 sd = segDist(p, prev, curr);
        float rSeg = mix(prevR, currR, sd.y);
        spit = min(spit, sd.x - rSeg);
        pathD = min(pathD, sd.x);
        prev = curr;
        prevR = currR;
      }

      // Fill lower-right corner cleanly beneath the outer sandy beach curve
      float lrCurveY = -.84 + .32 * smoothstep(.55, aspect + .05, p.x);
      float lrFill = max(p.y - lrCurveY, .38 - p.x);
      float prom = blend(spit, lrFill, .14);

      // Small dark coastal foreground rock tucked ONLY in the bottom-left corner (leaves bay wide open)
      float blCliff = p.y - (-1.16 + .82 * smoothstep(-.42, -1.48, p.x));
      float coastNoise = .022 * (fbm(p * 8.5) - .5);
      float land = min(prom, blCliff) + coastNoise;

      if (land < .045) {
        // Lacy white seafoam lapping along the curving cove shoreline
        float fTex = .60 + .40 * fbm(p * 18.);
        float shoreFoam = smoothstep(.036, .003, max(land, 0.)) * smoothstep(.045, -.02, land) * fTex;
        c = mix(c, foamCol, shoreFoam * .88 * inSea);

        // Land fill: warm golden sandy cove beach sweeping into the darker rocky promontory
        float tex = fbm(p * 11.);
        vec3 rockCol = mix(cliffDark, cliffLit, smoothstep(-.24, .02, -land) * .55 + tex * .45);
        vec3 beachCol = mix(sandShade, sandCol, smoothstep(-.42, -.02, land) * .65 + .35 * tex);

        // Generous golden sand along the sweeping right/bottom-right cove, transitioning to dark slate at the lighthouse promontory & bottom-left rock
        float onSpit = smoothstep(.06, -.06, prom - blCliff);
        float nearLighthouse = smoothstep(.34, .12, length(p - basePos));
        float sandMask = onSpit * (1. - nearLighthouse * .75);
        vec3 landCol = mix(rockCol, beachCol, sandMask);

        // Soft sandy cove trail curving smoothly up the spit to the lighthouse
        float trailMask = smoothstep(.024, .006, pathD) * onSpit * smoothstep(.03, -.02, prom);
        landCol = mix(landCol, vec3(.88, .82, .68), trailMask * .48);

        c = mix(c, landCol, smoothstep(.005, -.005, land));
      }
    }

    // 5. Glowing lighthouse standing right at the golden spiral's eye
    c = drawLighthouse(p, eye, c);

    // 6. Delicate golden-white logarithmic spiral hairline (alpha ~0.42) so the golden curl reads at card size
    float centerFade = smoothstep(.024, .085, r);
    float spLine = smoothstep(.0070, .0018, dSp) * centerFade;
    float spShadow = smoothstep(.016, .004, dSp) * centerFade;
    c = mix(c, vec3(.03, .06, .10), spShadow * .20);
    c = mix(c, vec3(1.0, .95, .78), spLine * .42);

    // Subtle focal glint right at the spiral's eye
    float eyeDot = smoothstep(.018, .009, r);
    c = mix(c, vec3(1.0, .97, .82), eyeDot * .50);
  }

  return c;
}
`,
  },
});
