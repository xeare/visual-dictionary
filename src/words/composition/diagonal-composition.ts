import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Diagonal composition',
  summary: 'Bold slants create energy and tension',
  meaning:
    'Arranging terrain, shapes, clouds, and action poses along a strong diagonal across the frame while keeping the camera level. Unlike flat horizontals and verticals, bold slants add tension, speed, and forward drive.',
  ask: 'Use diagonal composition: align major terrain slopes, silhouettes, and cloud bands along a 30 to 45 degree diagonal across the frame for energy, keeping the camera level instead of rolling the horizon.',
  right: [
    'Terrain, pose, and clouds sweep along one bold slant',
    'The frame feels energetic and moving even when still',
    'The distant horizon stays level while shapes angle sharply',
  ],
  wrong: [
    'Flat horizontal ground and stiff upright shapes that feel static',
    'Rolling the whole camera so the horizon leans (that is tilted camera)',
    'Lines converging to one focal point instead of sweeping across (that is leading lines)',
  ],
  searches:
    'slant angled dynamic energy action slope tension movement static flat diagonal composition ridge uphill sweep drama momentum',
  confusedWith: ['leading-lines', 'tilted-camera', 's-curve'],
  order: 12,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float tseg(vec2 p, vec2 a, vec2 b, float ra, float rb) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.);
  return length(pa - ba * h) - mix(ra, rb, h);
}

float hillY(float x, float diag) {
  float flatY = -0.36 + 0.015 * sin(x * 3.1 + 0.5);
  float slopeY = -0.26 + 0.42 * x + 0.025 * sin(x * 4.2 + 0.8);
  return mix(flatY, slopeY, diag);
}

float heroSDF(vec2 p, vec2 foot, float diag) {
  vec2 q = p - foot;
  float d = 1e3;
  if (diag < 0.5) {
    // Upright static stance
    d = min(d, tseg(q, vec2(-0.038, 0.0), vec2(-0.032, 0.17), 0.024, 0.028));
    d = min(d, tseg(q, vec2(0.038, 0.0), vec2(0.032, 0.17), 0.024, 0.028));
    d = min(d, tseg(q, vec2(0.0, 0.16), vec2(0.0, 0.37), 0.052, 0.048));
    d = min(d, length(q - vec2(0.0, 0.44)) - 0.052);
    // Upright spear held vertically
    d = min(d, tseg(q, vec2(0.09, 0.0), vec2(0.09, 0.66), 0.01, 0.008));
    d = min(d, tseg(q, vec2(0.09, 0.62), vec2(0.09, 0.77), 0.024, 0.002));
    // Arm reaching to spear
    d = min(d, tseg(q, vec2(0.03, 0.34), vec2(0.09, 0.28), 0.02, 0.017));
    // Limp vertical cape
    d = min(d, tseg(q, vec2(-0.04, 0.36), vec2(-0.065, 0.06), 0.024, 0.042));
  } else {
    // Dynamic charging stance leaning uphill along the diagonal
    d = min(d, tseg(q, vec2(-0.12, -0.05), vec2(-0.01, 0.14), 0.022, 0.028)); // back pushing leg
    d = min(d, tseg(q, vec2(0.11, 0.045), vec2(0.06, 0.16), 0.022, 0.028));   // front climbing leg
    d = min(d, tseg(q, vec2(0.0, 0.15), vec2(0.12, 0.34), 0.05, 0.046));      // leaning torso
    d = min(d, length(q - vec2(0.165, 0.40)) - 0.052);                        // head
    // Spear thrust forward along the rising diagonal
    d = min(d, tseg(q, vec2(-0.14, 0.18), vec2(0.42, 0.43), 0.01, 0.008));
    d = min(d, tseg(q, vec2(0.38, 0.412), vec2(0.55, 0.49), 0.026, 0.002));
    // Forward arm gripping spear
    d = min(d, tseg(q, vec2(0.10, 0.32), vec2(0.22, 0.34), 0.02, 0.017));
    // Billowing cape streaming backward along the diagonal with tapered tails
    float wave = 0.015 * sin((q.x + 0.1) * 16.0);
    d = min(d, tseg(q, vec2(0.08, 0.34), vec2(-0.34, 0.15 + wave), 0.044, 0.008));
    d = min(d, tseg(q, vec2(0.04, 0.29), vec2(-0.26, 0.14 - wave * 0.8), 0.036, 0.006));
  }
  return d;
}

float bannerSDF(vec2 p, vec2 base, float h, float diag) {
  vec2 q = p - base;
  // Strictly vertical pole in BOTH so the level camera is unmistakable
  float d = tseg(q, vec2(0.0, -0.05), vec2(0.0, h), 0.013, 0.01);
  if (diag < 0.5) {
    // Calm vertical hanging pennant
    d = min(d, tseg(q, vec2(0.022, h - 0.02), vec2(0.03, h - 0.24), 0.028, 0.012));
  } else {
    // Wind-whipped diagonal banner streaming upward-right parallel to the slope
    float w = 0.012 * sin(q.x * 18.0);
    d = min(d, tseg(q, vec2(0.0, h - 0.02), vec2(0.28, h + 0.10 + w), 0.038, 0.005));
    d = min(d, tseg(q, vec2(0.0, h - 0.05), vec2(0.22, h + 0.05 - w), 0.022, 0.004));
  }
  return d;
}

vec3 picture(vec2 p) {
  float diag = on;

  // Sunset sky: deep violet zenith -> crimson mid -> amber-gold horizon (level in both)
  vec3 skyTop = vec3(0.09, 0.03, 0.19);
  vec3 skyMid = vec3(0.56, 0.11, 0.22);
  vec3 skyHor = vec3(1.05, 0.45, 0.13);
  vec3 c = mix(skyHor, skyMid, smoothstep(-0.14, 0.34, p.y));
  c = mix(c, skyTop, smoothstep(0.28, 0.98, p.y));

  // Glowing sunset sun in upper-right (clear of the right banner)
  vec2 sunPos = vec2(0.76, 0.62);
  float sunDist = length(p - sunPos);
  c += vec3(1.1, 0.45, 0.12) * exp(-sunDist * 2.4) * 0.55;
  c = mix(c, vec3(1.55, 0.92, 0.48), smoothstep(0.135, 0.115, sunDist));

  // Clouds & sunbeams: flat horizontal bands (without) vs bold rising diagonal streaks (with)
  if (diag < 0.5) {
    float n1 = fbm(vec2(p.x * 1.1 + 1.2, p.y * 8.5));
    float band = smoothstep(0.46, 0.72, n1) * smoothstep(-0.08, 0.25, p.y) * smoothstep(0.95, 0.55, p.y);
    vec3 cloudCol = mix(vec3(0.95, 0.52, 0.28), vec3(0.32, 0.10, 0.24), smoothstep(0.05, 0.75, p.y));
    c = mix(c, cloudCol, band * 0.65);
  } else {
    vec2 dp = p * turn(-0.42);
    float n1 = fbm(vec2(dp.x * 1.2 + 2.0, dp.y * 8.0));
    float streak = smoothstep(0.44, 0.70, n1) * smoothstep(-0.25, 0.18, p.y);
    vec3 cloudCol = mix(vec3(1.0, 0.56, 0.26), vec3(0.34, 0.10, 0.25), smoothstep(0.0, 0.8, p.y));
    c = mix(c, cloudCol, streak * 0.72);
    // Bold diagonal sunbeams echoing the rising slant
    float beam = sin(dp.y * 19.0 + 0.6) * 0.5 + 0.5;
    beam = pow(beam, 4.0) * smoothstep(-0.2, 0.5, p.y) * exp(-abs(p.x - 0.1) * 0.7);
    c += vec3(1.1, 0.55, 0.20) * beam * 0.24;
  }

  // Strictly horizontal distant horizon / calm sea strip at y = -0.14 (proves level camera)
  float horLine = -0.14;
  if (p.y < horLine) {
    vec3 sea = mix(vec3(0.55, 0.20, 0.18), vec3(0.22, 0.08, 0.16), smoothstep(horLine, -0.45, p.y));
    float shimmer = exp(-abs(p.x - sunPos.x) * 2.2) * (0.5 + 0.5 * sin(p.y * 120.0));
    sea += vec3(0.95, 0.48, 0.16) * shimmer * 0.35 * smoothstep(-0.35, horLine, p.y);
    c = mix(c, sea, smoothstep(horLine + 0.006, horLine - 0.006, p.y));
  }

  // Midground ridge: flat horizontal hills (without) vs sweeping diagonal mountain ridge (with)
  float midFlat = -0.14 + 0.055 * noise(vec2(p.x * 2.2 + 4.0, 1.0));
  float midDiag = -0.06 + 0.36 * p.x + 0.11 * noise(vec2(p.x * 2.8 + 1.5, 2.0));
  float midY = mix(midFlat, midDiag, diag);
  vec3 midCol = mix(vec3(0.28, 0.07, 0.16), vec3(0.18, 0.05, 0.13), smoothstep(midY, midY - 0.35, p.y));
  c = mix(c, midCol, smoothstep(0.006, -0.006, p.y - midY));

  // Foreground hillside ridge
  float fgY = hillY(p.x, diag);
  float fgMask = smoothstep(0.006, -0.006, p.y - fgY);
  // Subtle warm amber rim along the top edge of the foreground slope
  float rim = smoothstep(0.026, 0.0, abs(p.y - fgY)) * 0.45;
  vec3 fgCol = mix(vec3(0.10, 0.03, 0.08), vec3(0.05, 0.015, 0.05), smoothstep(fgY, fgY - 0.55, p.y));
  // Subtle diagonal rock strata / grass lines on the slope when on
  if (diag > 0.5) {
    vec2 sp = p * turn(-0.40);
    float strata = smoothstep(0.45, 0.78, noise(vec2(sp.x * 4.0, sp.y * 26.0)));
    fgCol += vec3(0.08, 0.02, 0.04) * strata * smoothstep(fgY - 0.5, fgY - 0.05, p.y);
  }
  c = mix(c, fgCol, fgMask);
  c += vec3(0.95, 0.42, 0.15) * rim * fgMask;

  // Two banner poles planted on the foreground ridge
  vec2 b1 = vec2(-0.78, hillY(-0.78, diag));
  vec2 b2 = vec2(0.58, hillY(0.58, diag));
  float bd = min(bannerSDF(p, b1, 0.48, diag), bannerSDF(p, b2, 0.46, diag));
  vec3 silCol = vec3(0.06, 0.018, 0.055);
  c = mix(c, silCol, smoothstep(0.006, -0.006, bd));

  // Hero silhouette in center-left
  vec2 heroFoot = vec2(-0.08, hillY(-0.08, diag));
  float hd = heroSDF(p, heroFoot, diag);
  c = mix(c, silCol, smoothstep(0.006, -0.006, hd));
  // Warm sunset rim highlight on the sun-facing upper-right edge of the hero
  float heroRim = smoothstep(0.012, 0.0, abs(hd)) * smoothstep(0.0, 0.018, heroSDF(p + vec2(0.014, 0.014), heroFoot, diag));
  c += vec3(1.0, 0.56, 0.22) * heroRim * 0.65;

  // Faint diagonal wind streaks in the sky when on to heighten kinetic energy
  if (diag > 0.5 && p.y > fgY) {
    vec2 wp = p * turn(-0.42);
    float wLine = smoothstep(0.006, 0.0, abs(fract(wp.y * 2.6 + 0.3) - 0.5) - 0.002)
                * smoothstep(0.55, 0.85, sin(wp.x * 3.8 + floor(wp.y * 2.6) * 2.1));
    c += vec3(1.0, 0.68, 0.38) * wLine * 0.22;
  }

  return c;
}
`,
  },
});
