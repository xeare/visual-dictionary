import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Depth layering',
  summary: 'Foreground, middle and back planes',
  meaning:
    'Arranging a scene into distinct foreground, midground and background planes gives even a flat image instant depth. Dark shapes frame the front, the subject stays clear in the middle, and pale ridges recede behind.',
  ask: 'Use depth layering: frame the corners with dark foreground silhouettes, keep the midground subject crisp and lit, and place 2 or 3 paler background planes behind it instead of one flat plane.',
  right: [
    'Clear jump between front, middle and back planes',
    'Dark foreground frames the subject without blocking it',
  ],
  wrong: [
    'Everything sits on one flat plane with no separation',
    'Distant layers only turn blue with no foreground framing (that is aerial perspective)',
  ],
  searches:
    'flat scene no depth foreground midground background planes parallax layers 2d vista silhouette framing cardboard cutout stage',
  confusedWith: ['aerial-perspective', 'distance-fog', 'silhouette-art', 'tangents', 'sprite-sorting-error'],
  order: 25,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float pine(vec2 p, vec2 base, float h, float w) {
  vec2 q = p - base;
  float trunk = box(q - vec2(0., h * .12), vec2(w * .14, h * .14), .0);
  float t = clamp((q.y - h * .16) / (h * .84), 0., 1.);
  float tiers = .64 + .36 * fract((1. - t) * 4.2);
  float halfW = w * (1. - t * .92) * tiers;
  float crown = max(abs(q.x) - halfW, max(h * .16 - q.y, q.y - h));
  return min(trunk, crown);
}

float leafCluster(vec2 p, vec2 c, float r) {
  return length(p - c) - r;
}

float towerMask(vec2 p, out vec3 col) {
  vec2 q = p - vec2(.08, -.20);
  // Tapered stone-and-timber tower body
  float wBody = mix(.105, .072, clamp(q.y / .44, 0., 1.));
  float body = max(abs(q.x) - wBody, max(-q.y - .04, q.y - .42));
  // Lookout wooden deck & parapet
  float deck = box(q - vec2(0., .435), vec2(.118, .026), .004);
  // Upper lantern chamber
  float room = box(q - vec2(0., .515), vec2(.084, .058), .003);
  // Pitched pointed roof
  vec2 rq = q - vec2(0., .565);
  float roofW = max(0., .135 * (1. - rq.y / .145));
  float roof = max(abs(rq.x) - roofW, max(-rq.y, rq.y - .145));
  // Spire and tiny pennant
  float spire = box(q - vec2(0., .74), vec2(.006, .045), .0);
  vec2 fq = q - vec2(.042, .755);
  float flag = max(abs(fq.y) - .018 * (1. - clamp((fq.x + .035) / .08, 0., 1.)), max(-fq.x - .035, fq.x - .045));

  float d = body;
  // Sun from upper-left: warm sunlit left side, cool shadowed right side
  float lit = smoothstep(.015, -.025, q.x);
  vec3 stone = mix(vec3(.13, .16, .15), vec3(.48, .38, .23), lit);
  stone *= .92 + .12 * noise(q * 28.);
  vec3 wood = mix(vec3(.07, .10, .10), vec3(.28, .20, .12), lit);
  vec3 roofCol = mix(vec3(.04, .08, .09), vec3(.14, .21, .19), lit);

  col = stone;
  if (deck < d) { d = deck; col = wood; }
  if (room < d) { d = room; col = mix(vec3(.10, .13, .13), vec3(.36, .28, .18), lit); }
  if (roof < d) { d = roof; col = roofCol; }
  if (spire < d) { d = spire; col = vec3(.06, .09, .09); }
  if (flag < d) { d = flag; col = vec3(.82, .35, .14); }

  // Warm glowing lookout window + lower slit window
  float winTop = box(q - vec2(-.012, .515), vec2(.032, .026), .004);
  float winMid = box(q - vec2(-.014, .27), vec2(.014, .028), .003);
  col = mix(col, vec3(1.15, .74, .24), smoothstep(.005, -.003, min(winTop, winMid)));
  return d;
}

vec3 picture(vec2 p) {
  // Warm golden-teal sky (identical in without and with)
  vec3 sky = mix(vec3(.86, .78, .50), vec3(.14, .35, .39), smoothstep(-.22, .95, p.y));
  float glow = exp(-length(p - vec2(-.24, .24)) * 1.45);
  sky += vec3(.22, .18, .08) * glow;
  vec3 c = sky;

  if (on > .5) {
    // Background plane 2 (farthest pale alpine peaks framing the valley)
    float peakFar = .12
      + .34 * max(0., 1. - abs(p.x + .84) * 1.35)
      + .28 * max(0., 1. - abs(p.x - .88) * 1.35)
      + .14 * max(0., 1. - abs(p.x - .22) * 1.8)
      + .09 * (fbm(vec2(p.x * 2.8 + 4.2, 1.7)) - .5);
    float mFar = smoothstep(.005, -.005, p.y - peakFar);
    vec3 colFar = mix(vec3(.56, .66, .54), vec3(.32, .48, .45), smoothstep(-.25, .45, p.y));
    c = mix(c, colFar, mFar);

    // Background plane 1 (mid-far overlapping mountain ridge)
    float peakMidFar = -.04
      + .22 * exp(-pow((p.x + .58) * 1.65, 2.))
      + .20 * exp(-pow((p.x - .72) * 1.45, 2.))
      + .08 * (fbm(vec2(p.x * 3.1 + 11.4, 3.3)) - .5);
    float mMidFar = smoothstep(.005, -.005, p.y - peakMidFar);
    float rimMidFar = smoothstep(.05, .0, peakMidFar - p.y);
    vec3 colMidFar = mix(vec3(.30, .46, .40), vec3(.13, .29, .29), smoothstep(-.45, .18, p.y));
    colMidFar += vec3(.06, .08, .04) * rimMidFar;
    c = mix(c, colMidFar, mMidFar);
  }

  // Midground hero plane (IDENTICAL in without and with!)
  float midH = -.38
    + .20 * exp(-pow((p.x - .08) * 1.55, 2.))
    + .08 * exp(-pow((p.x + .72) * 1.8, 2.))
    + .05 * (fbm(vec2(p.x * 3.4 + 2.1, 6.5)) - .5);

  // Midground pine trees sitting cleanly on the midground ridge
  float mp1 = pine(p, vec2(-.52, -.30), .28, .090);
  float mp2 = pine(p, vec2(-.34, -.26), .22, .072);
  float mp3 = pine(p, vec2(.50, -.34), .27, .086);
  float midPines = min(mp1, min(mp2, mp3));
  vec3 midPineCol = mix(vec3(.07, .17, .13), vec3(.16, .31, .16), smoothstep(.04, -.04, fract(p.x * 5.) - .5) * .45 + .35);
  c = mix(c, midPineCol, smoothstep(.004, -.004, midPines));

  // Watchtower on midground plateau
  vec3 tCol;
  float tDist = towerMask(p, tCol);
  c = mix(c, tCol, smoothstep(.004, -.004, tDist));

  // Midground terrain ridge
  float mMid = smoothstep(.004, -.004, p.y - midH);
  float grassBand = smoothstep(.11, .02, midH - p.y);
  float cliffTex = fbm(vec2(p.x * 7.5, p.y * 10.));
  vec3 rockCol = mix(vec3(.06, .12, .11), vec3(.14, .21, .16), cliffTex);
  vec3 grassCol = mix(vec3(.11, .24, .14), vec3(.25, .39, .18), smoothstep(.08, .0, midH - p.y));
  vec3 midCol = mix(rockCol, grassCol, grassBand);
  c = mix(c, midCol, mMid);

  if (on > .5) {
    // Foreground plane: rich dark framing silhouettes close to the camera
    vec3 fgCol = vec3(.011, .028, .032);

    // Lower-left rocky bank + tall foreground pines & layered shrubs
    float fgLeftBank = -.48 - .56 * smoothstep(-1.38, -.32, p.x) + .05 * (fbm(vec2(p.x * 5.5, 2.2)) - .5);
    float fgLeft = p.y - fgLeftBank;
    fgLeft = min(fgLeft, pine(p, vec2(-1.22, -.64), 1.08, .31));
    fgLeft = min(fgLeft, pine(p, vec2(-.84, -.76), .76, .23));
    fgLeft = min(fgLeft, leafCluster(p, vec2(-.56, -.88), .18));
    fgLeft = min(fgLeft, leafCluster(p, vec2(-.38, -.96), .15));
    fgLeft = min(fgLeft, leafCluster(p, vec2(-.70, -.86), .16));

    // Lower-right rocky bank + framing foreground pines & layered shrubs
    float fgRightBank = -.50 - .54 * smoothstep(1.38, .34, p.x) + .05 * (fbm(vec2(p.x * 5.5 + 5., 4.1)) - .5);
    float fgRight = p.y - fgRightBank;
    fgRight = min(fgRight, pine(p, vec2(1.22, -.66), 1.05, .30));
    fgRight = min(fgRight, pine(p, vec2(.88, -.80), .70, .21));
    fgRight = min(fgRight, leafCluster(p, vec2(.62, -.90), .17));
    fgRight = min(fgRight, leafCluster(p, vec2(.44, -.97), .14));
    fgRight = min(fgRight, leafCluster(p, vec2(.76, -.88), .15));

    float fg = min(fgLeft, fgRight);
    c = mix(c, fgCol, smoothstep(.005, -.005, fg));
  }

  return c;
}
`,
  },
});
