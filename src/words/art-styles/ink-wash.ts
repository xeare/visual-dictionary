import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Ink wash',
  summary: 'Black ink washes on paper',
  meaning:
    'Shades of black and gray ink bleed softly into warm paper, paired with bold, uneven brush outlines and bare paper highlights. Like traditional East Asian sumi-e paintings.',
  ask: 'Use an ink wash (sumi-e) style: monochrome black-to-gray washes bleeding softly into warm paper, uneven calligraphic brush outlines, and bare paper highlights, with no full color or crisp hatch lines.',
  right: [
    'Layered black and gray ink washes',
    'Uneven calligraphic brush outlines',
    'Warm paper showing through highlights',
  ],
  wrong: [
    'Multi-colored washes (that is watercolor)',
    'Thick opaque color strokes (that is painterly)',
    'Crisp parallel shadow lines (that is hatching)',
  ],
  searches:
    'sumi-e sumie calligraphy brush bamboo monochrome black white charcoal wash rice paper okami chinese japanese eastern painting',
  confusedWith: ['watercolor', 'painterly', 'hatching', 'ukiyo-e'],
  order: 75,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      effect: {
        depth: true,
        glsl: /* glsl */ `
float fbm(vec2 p) {
  return noise(p) * .54 + noise(p * 2.1 + 13.7) * .28 + noise(p * 4.7 + 31.4) * .18;
}

float logDepth(vec2 uv) {
  return log(clamp(distanceAt(uv), 1., 28.));
}

// Eight-direction edge sample returning depth jump, color jump, and edge direction for calligraphic brush nib width.
vec4 contourAt(vec2 uv, float r) {
  float dMax = 0., cMax = 0.;
  vec2 grad = vec2(0.);
  float d0 = logDepth(uv);
  vec3 c0 = screen(scene(uv));
  for (int i = 0; i < 8; i++) {
    float a = float(i) * .785398;
    vec2 dir = vec2(cos(a), sin(a));
    vec2 u = clamp(uv + vec2(dir.x / aspect, dir.y) * r, vec2(.001), vec2(.999));
    float dd = logDepth(u) - d0;
    float dc = length(screen(scene(u)) - c0);
    dMax = max(dMax, abs(dd));
    cMax = max(cMax, dc);
    grad += dir * (dd * 3. + dc);
  }
  return vec4(dMax, cMax, grad);
}

vec3 effect(vec2 uv) {
  vec2 p = even(uv);

  // Sweeping hand-brushed warp shared by wash and contour so ink stays aligned with brush strokes.
  vec2 sweep = (vec2(fbm(p * 3.4), fbm(p * 3.4 + 17.3)) - .5) * .009;
  vec2 bleed = (vec2(fbm(p * 10. + 4.1), fbm(p * 10. + 29.4)) - .5) * .005;
  vec2 cuv = clamp(uv + sweep, vec2(.001), vec2(.999));
  vec2 wuv = clamp(uv + sweep + bleed, vec2(.001), vec2(.999));

  // Painted base simplified into broad wet ink washes.
  vec3 c = screen(calm(wuv, .02));
  float lum = dot(c, vec3(.299, .587, .114));
  float dist = distanceAt(wuv);
  float isObj = solid(wuv);

  // Foreground subject vs. misty midground grass and distant mountains.
  float fg = smoothstep(8.4, 6.9, dist) * isObj;
  float midFade = smoothstep(7.6, 17., dist);
  float mistWave = fbm(vec2(p.x * 2. + 1.3, p.y * 5.6 + 3.2));
  float mist = midFade * (.48 + .52 * mistWave);

  // Sumi-e tonal curve: bright bare-paper highlights, luminous smoky mid-gray washes, velvety sumi-black deepest shadows.
  float dark = clamp(1. - lum, 0., 1.);
  float midWashTone = pow(smoothstep(.2, .94, dark), 1.32) * .72;
  float deepCrevice = smoothstep(.82, .96, dark) * .32;
  float washBase = clamp(midWashTone + deepCrevice, 0., .96);

  // Soft layered wet-wash tiers (pale mist, smoky gray, deep charcoal) without hard steps.
  float tiered = mix(washBase, floor(washBase * 4. + .35) / 4., .2);

  // Cloudy wet pigment dilution and organic watery mottling inside each wash.
  float dilution = fbm(p * 4.2 + 6.7);
  float poolGrain = noise(p * 15. + 3.1);
  float wetWash = tiered * (.56 + .76 * dilution) * (.86 + .26 * poolGrain);
  // Keep truly black pockets (eyes, deepest shadows) velvety dark.
  wetWash = max(wetWash, smoothstep(.86, .96, dark) * .92);

  // Darker drying-ink pooling near wash transitions.
  vec4 poolInfo = contourAt(wuv, .01);
  float washPool = smoothstep(.18, .55, poolInfo.y) * fg * (.16 + .24 * dilution);

  // Background grass, tree and far hill dissolve into poetic pale misty washes and bare paper.
  float bgWash = wetWash * mix(.92, .26, mist);
  float skyMist = smoothstep(.48, .88, fbm(vec2(p.x * 1.5 + 2.4, p.y * 4.))) * smoothstep(.22, .95, uv.y) * .12;
  float ink = mix(skyMist, mix(bgWash, wetWash + washPool, fg), isObj);

  // Directional calligraphy nib + organic brush pressure for expressive thick-to-thin strokes.
  vec4 dirProbe = contourAt(cuv, .0055);
  vec2 edgeNormal = length(dirProbe.zw) > .001 ? normalize(dirProbe.zw) : vec2(0., 1.);
  // Held-brush nib bias: thicker on undersides and sweeping diagonal curves, finer on sunlit top-right edges.
  float nibBias = .45 + .55 * abs(dot(edgeNormal, normalize(vec2(.65, .76))));
  float shadeBias = .55 + .45 * smoothstep(.2, .8, dark);
  float wavePress = smoothstep(.2, .8, fbm(p * 2. + vec2(3.4, 1.8)));
  float pressure = clamp(wavePress * .62 + nibBias * shadeBias * .48, 0., 1.);

  float strokeR = mix(.0018, .0135, pressure * pressure);
  vec4 edges = contourAt(cuv, strokeR);

  float cDist = distanceAt(cuv);
  float cFg = smoothstep(8.5, 6.8, cDist);
  float sil = smoothstep(.055, .24, edges.x) * (.14 + .86 * cFg);
  float inner = smoothstep(.29, .66, edges.y) * cFg * .82;
  float rawStroke = max(sil, inner);

  // Dry-brush "flying white" (feibai) bristle streaks where the brush lifts thin.
  float bristle = noise(vec2(p.x * 30. + p.y * 22., p.y * 110. - p.x * 74.));
  float dryBreak = (1. - bristle) * .32 * (1. - pressure * .82) * (1. - sil * .55);
  float brush = smoothstep(.18, .62, rawStroke * (.8 + .48 * pressure) - dryBreak);

  // Soft capillary wet-ink feathering bleeding outward from dark calligraphic strokes into absorbent paper.
  vec4 haloEdges = contourAt(wuv, .016);
  float capillary = smoothstep(.08, .38, haloEdges.x) * cFg * (.22 + .36 * dilution);

  // Combine washes, capillary ink bleed, and bold calligraphic brushwork.
  float totalInk = clamp(max(ink + capillary * .44, brush * .97), 0., 1.);

  // Warm fibrous rice paper (xuan / washi) texture.
  float grain = noise(p * 185.);
  float fiber1 = noise(vec2(p.x * 22., p.y * 170. + noise(p * 11.) * 4.5));
  float fiber2 = noise(vec2(p.x * 160. + noise(p * 10. + 6.) * 4.5, p.y * 20.));
  float paperTex = .942 + .058 * grain + .04 * (fiber1 * .6 + fiber2 * .4 - .5);

  vec3 paper = vec3(.958, .926, .856) * paperTex;
  vec3 lightWash = vec3(.73, .715, .685);
  vec3 midWash = vec3(.33, .328, .325);
  vec3 sumiBlack = vec3(.052, .05, .048);

  // Three-stop sumi ink ramp: warm bare paper -> pale mist -> smoky charcoal -> velvety sumi black.
  vec3 col = mix(paper, lightWash, smoothstep(0., .32, totalInk));
  col = mix(col, midWash, smoothstep(.24, .65, totalInk));
  col = mix(col, sumiBlack, smoothstep(.58, .94, totalInk));
  return col;
}`,
      },
    },
  },
});
