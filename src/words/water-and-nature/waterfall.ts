import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Waterfall',
  summary: 'Water pouring down a cliff face',
  meaning:
    'Fast-falling sheets of water tumbling down a cliff face. Clear blue-green water accelerates over the crest into frothy white vertical streaks, raising billowing mist and churning foam rings in the plunge pool below.',
  ask: 'Add a waterfall: clear blue-green water curving over the cliff lip into fast vertical white frothy streaks, with rising mist spray and churning foam rings in the plunge pool, never a flat solid sheet.',
  right: [
    'Translucent blue-green crest turning into frothy white vertical streaks',
    'Soft glowing mist and churning foam rings where water hits the pool',
  ],
  wrong: [
    'A uniform opaque white ribbon with no texture or mist',
    'Foam only on a flat shoreline (that is foam) or horizontal streaks (that is a flow map)',
  ],
  searches:
    'cascade falls cliff plunge pool spray mist pouring stream rapids tumbling water drop',
  confusedWith: ['foam', 'flow-map'],
  order: 65,
  picture: {
    kind: 'painted',
    still: 1.4,
    glsl: /* glsl */ `
float cliffRim(float x) {
  // Dramatic rocky flanks on both sides with a central spillway notch and side ledge
  float flanks = .66 + .08 * smoothstep(.35, 1.15, abs(x + .04));
  float u = (x + .04) / .36;
  float v = (x - .42) / .12;
  float notch = exp(-u * u) * .2;
  float sideNotch = exp(-v * v) * .08;
  return flanks - notch - sideNotch + .022 * sin(x * 3.7 + .4) + .022 * (fbm(vec2(x * 4., 1.2)) - .5);
}

float poolEdge(float x) {
  return -.35 + .035 * sin(x * 2.3 - .4) + .02 * (noise(vec2(x * 5., 3.1)) - .5);
}

float fallColumn(vec2 p, float cx, float halfW, float topY, float botY, float seed) {
  float dropT = clamp((topY - p.y) / max(topY - botY, .01), 0., 1.);
  float w = halfW * (1. + .24 * dropT);
  float wobble = .018 * sin(p.y * 10. + seed * 4.) + .015 * (noise(vec2(p.y * 6. + time * 1.4, seed)) - .5);
  float dx = abs(p.x - cx + wobble);
  // Gently arched top lip so the crest curves naturally over the rock
  float t = clamp(dx / max(halfW, .01), 0., 1.2);
  float archTop = topY - .028 * t * t;
  float edge = 1. - smoothstep(w * .76, w * 1.1, dx);
  float topMask = smoothstep(archTop + .018, archTop - .022, p.y);
  float botMask = smoothstep(botY - .035, botY + .045, p.y);
  return edge * topMask * botMask;
}

vec3 picture(vec2 p) {
  // 1. Bright sunlit sky with soft clouds
  vec3 sky = mix(vec3(.66, .84, .95), vec3(.19, .48, .84), smoothstep(.1, 1.05, p.y));
  float cloud = smoothstep(.45, .74, fbm(vec2(p.x * 1.3 + .2, p.y * 3.2 - .4)));
  sky = mix(sky, vec3(.97, .99, 1.), cloud * .46 * smoothstep(.38, .88, p.y));

  // Distant misty forest hills peaking behind the cliff
  float ridge = .79 + .07 * sin(p.x * 2.1 + 1.2) + .045 * fbm(vec2(p.x * 4.5, 2.3));
  vec3 c = sky;
  if (p.y < ridge + .02) {
    vec3 distHills = mix(vec3(.16, .37, .33), vec3(.46, .66, .69), smoothstep(.48, .92, p.y));
    c = mix(c, distHills, smoothstep(ridge + .012, ridge - .012, p.y));
  }

  float rim = cliffRim(p.x);
  float rimEdge = rim + .018 * sin(p.x * 19.) + .018 * (noise(p * 14.) - .5);
  float shoreline = poolEdge(p.x);

  // 2. Stratified rocky cliff face with crevices, sunlit ledges, and lush moss
  if (p.y < rimEdge + .02) {
    float strata = sin(p.y * 30. + fbm(p * vec2(3.2, 6.5)) * 4.8);
    float bigRock = fbm(p * vec2(3.2, 4.2) + vec2(1.4, .5));
    float detail = fbm(p * vec2(11., 18.));
    float crevices = smoothstep(.26, .48, detail) * (.65 + .35 * smoothstep(-.6, .6, strata));
    float ledgeBand = smoothstep(.58, .9, sin(p.y * 12. + 1.6 + noise(p * 3.2) * 1.5));

    // Directional top-left sunlight across rock planes
    float h0 = bigRock * .6 + detail * .3 + strata * .1;
    float hL = fbm((p + vec2(-.02, .022)) * vec2(3.2, 4.2) + vec2(1.4, .5)) * .6
             + fbm((p + vec2(-.02, .022)) * vec2(11., 18.)) * .3;
    float lit = clamp(.56 + (hL - h0) * 5.8 + ledgeBand * .24, .16, 1.3);

    // Subtle gorge shadow in the recessed center cliff
    float g = (p.x + .04) / .45;
    float gorgeAO = 1. - .32 * exp(-g * g) * smoothstep(shoreline, rim, p.y);

    vec3 rockDark = vec3(.11, .1, .11);
    vec3 rockMid = vec3(.28, .25, .23);
    vec3 rockWarm = vec3(.4, .35, .3);
    vec3 rockCol = mix(rockDark, rockMid, crevices);
    rockCol = mix(rockCol, rockWarm, smoothstep(.52, .82, bigRock) * .65);
    rockCol *= lit * gorgeAO;

    // Lush emerald moss crowning the cliff top and clinging to ledges
    float topMoss = smoothstep(rim - .15 - .05 * noise(p * 10.), rim - .02, p.y);
    float ledgeMoss = ledgeBand * smoothstep(.44, .7, fbm(p * vec2(5., 8.) + 3.2)) * smoothstep(-.26, .42, p.y);
    // Keep the rocky spillway channel bare stone so the dry cliff reads clearly
    float nc = (p.x + .04) / .28;
    float notchClear = 1. - .72 * exp(-nc * nc) * smoothstep(.52, .22, p.y);
    float mossAmt = clamp(max(topMoss, ledgeMoss * .85) * notchClear, 0., 1.);
    vec3 mossCol = mix(vec3(.06, .24, .06), vec3(.22, .48, .11), fbm(p * 18.));
    mossCol *= (.72 + .48 * smoothstep(rim - .16, rim + .02, p.y));
    rockCol = mix(rockCol, mossCol, smoothstep(.26, .62, mossAmt));

    c = mix(c, rockCol, smoothstep(rimEdge + .01, rimEdge - .01, p.y));
  }

  // 3. Turquoise plunge pool at the base of the cliff
  if (p.y < shoreline + .02) {
    float depthT = clamp((shoreline - p.y) / .68, 0., 1.);
    vec3 deepPool = vec3(.02, .21, .31);
    vec3 midPool = vec3(.04, .44, .52);
    vec3 shallowPool = vec3(.1, .57, .58);
    vec3 pool = mix(deepPool, midPool, smoothstep(0., .48, depthT));
    pool = mix(pool, shallowPool, smoothstep(.42, 1., depthT));

    // Gentle still-water ripples and subtle sky sheen
    float wave = noise(vec2(p.x * 12., p.y * 42. - time * .25)) * .55
               + noise(vec2(p.x * 26. + 3., p.y * 72. + time * .18)) * .45;
    float sheen = smoothstep(.56, .84, wave) * (.07 + .09 * depthT);
    pool += vec3(.28, .48, .56) * sheen;

    // Shadow grounding right along the cliff base
    pool *= mix(.52, 1., smoothstep(0., .15, shoreline - p.y));

    c = mix(c, pool, smoothstep(shoreline + .01, shoreline - .01, p.y));
  }

  // 4. Waterfall (ONLY when on > 0.5)
  if (on > .5) {
    float topMain = cliffRim(-.04) + .015;
    float botMain = poolEdge(-.04) - .015;
    float topSide = cliffRim(.42) + .01;
    float botSide = poolEdge(.42) - .01;

    // Main broad cascade + secondary side ribbon tumbling down a rock step
    float mainCol = fallColumn(p, -.04, .25, topMain, botMain, 1.3);
    float sideCol = fallColumn(p, .42, .072, topSide, botSide, 4.7);
    float fallMask = clamp(mainCol + sideCol, 0., 1.);

    if (fallMask > .001) {
      float dropT = clamp((topMain - p.y) / max(topMain - botMain, .01), 0., 1.);

      // Fast downward-scrolling vertical ribbons & aerated frothy streaks
      float vSpeed = time * 2.6;
      float s1 = fbm(vec2(p.x * 20., p.y * 3. + vSpeed));
      float s2 = fbm(vec2(p.x * 42. + 5.2, p.y * 6.5 + vSpeed * 1.5));
      float s3 = noise(vec2(p.x * 74. - 2.1, p.y * 13. + vSpeed * 1.9));
      float streaks = s1 * .46 + s2 * .36 + s3 * .18;

      // Clear translucent blue-green at the crest -> frothy white vertical streaks below
      float crestZone = smoothstep(.28, 0., dropT);
      float lh = (p.y - .07) / .075;
      float ledgeHit = exp(-lh * lh) * smoothstep(.28, .02, abs(p.x + .06));
      float froth = smoothstep(.34 - dropT * .16 - ledgeHit * .22, .72 - dropT * .08, streaks);

      vec3 clearWater = mix(vec3(.05, .44, .56), vec3(.16, .64, .74), s1);
      vec3 frothCol = mix(vec3(.68, .9, .96), vec3(1., 1., 1.), smoothstep(.38, .84, streaks + ledgeHit * .25));

      vec3 waterCol = mix(clearWater, frothCol, clamp(froth * (1. - crestZone * .62) + ledgeHit * .55, 0., 1.));
      // Crisp sunlit highlight bending over the crest lip
      float ls = (p.y - (topMain - .03)) / .032;
      float lipSheen = exp(-ls * ls) * (.5 + .5 * s2);
      waterCol += vec3(.42, .56, .6) * lipSheen * .65;

      // Translucent at crest and outer wisps, dense in bright frothy ribbons
      float alpha = fallMask * clamp(.56 + .44 * froth + crestZone * .24, 0., .98);
      c = mix(c, waterCol, alpha);
    }

    // Churning white plunge-pool boil & concentric foam rings spreading across the pool
    if (p.y < shoreline + .05) {
      vec2 qMain = vec2((p.x + .04) * .68, (p.y - (botMain - .03)) * 2.45);
      float rMain = length(qMain);

      vec2 qSide = vec2((p.x - .42) * 1.25, (p.y - (botSide - .02)) * 2.6);
      float rSide = length(qSide);

      float boilNoise = fbm(vec2(p.x * 16., p.y * 28. - time * .9));
      float boil = smoothstep(.34, .06, rMain) * (.62 + .58 * boilNoise)
                 + smoothstep(.2, .04, rSide) * (.55 + .55 * boilNoise);

      // Clear concentric elliptical foam rings radiating outward
      float ringPhase = rMain * 24. - time * 3.2 + (fbm(p * 10.) - .5) * 1.4;
      float rings = smoothstep(.32, .84, sin(ringPhase))
                  * smoothstep(.95, .16, rMain)
                  * smoothstep(.1, .22, rMain);
      float ringBreakup = .45 + .55 * smoothstep(.28, .72, fbm(vec2(p.x * 16., p.y * 32. + time * .35)));
      float ringFoam = rings * ringBreakup * .85;

      float poolFoam = clamp(boil + ringFoam, 0., 1.) * smoothstep(shoreline + .025, shoreline - .02, p.y);
      vec3 foamCol = mix(vec3(.74, .92, .97), vec3(.99, 1., 1.), smoothstep(.28, .78, poolFoam));
      c = mix(c, foamCol, smoothstep(.15, .68, poolFoam));
    }

    // Billowing sunlit mist & spray cloud rising from the plunge base
    vec2 mPos = vec2((p.x - .05) * .72, (p.y + .3) * 1.25);
    float mDist = length(mPos);
    float mDrift = fbm(vec2(p.x * 3.8, p.y * 4.4 - time * .45)) * .62
                 + fbm(vec2(p.x * 8.5 + 2.1, p.y * 9.5 - time * .75)) * .38;
    float mist = smoothstep(.72, .04, mDist) * smoothstep(.24, .74, mDrift);
    mist *= smoothstep(-.78, -.32, p.y) * smoothstep(.38, -.26, p.y);
    vec3 mistCol = mix(vec3(.84, .94, .98), vec3(1., 1., 1.), smoothstep(.32, .74, mDrift));
    c = mix(c, mistCol, clamp(mist * .82, 0., .82));
  }

  // 5. Foreground mossy boulders framing bottom corners (identical with & without)
  float bLeft = length((p - vec2(-1.14, -.88)) * vec2(.84, 1.35)) - .44 + .035 * (fbm(p * 11.) - .5);
  float bRight = length((p - vec2(1.16, -.86)) * vec2(.86, 1.3)) - .4 + .032 * (fbm(p * 11. + 4.) - .5);
  float boulder = min(bLeft, bRight);
  if (boulder < .01) {
    float bTex = fbm(p * 18.);
    float litB = clamp(.5 + (p.y + .84) * 1.5 - abs(p.x) * .22 + .35 * (bTex - .5), .18, 1.15);
    vec3 bCol = vec3(.2, .19, .18) * litB;
    float bMoss = smoothstep(-.75, -.58, p.y + .05 * noise(p * 16.));
    bCol = mix(bCol, vec3(.12, .34, .08) * litB, bMoss * .85);
    c = mix(c, bCol, smoothstep(.008, -.008, boulder));
  }

  return c;
}
`,
  },
});
