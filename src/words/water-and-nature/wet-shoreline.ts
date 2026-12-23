import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Wet shoreline',
  summary: 'Dark, glossy band above the waterline',
  meaning:
    'Water laps and wicks upward into stone, wood, and sand right above the waterline, turning a narrow band dark and glossy. It fades smoothly into dry matte ground higher up, so water looks grounded in the terrain.',
  ask: 'Add a wet shoreline band 25 to 40 cm above water: darken stone, wood, and sand, add glossy sky sheen, and feather unevenly into dry matte ground instead of a hard dry cut.',
  right: [
    'Stone, wood, and pebbles turn dark and glossy right above the water',
    'The damp band climbs unevenly and feathers smoothly into dry matte surfaces',
    'Water looks settled into the bank instead of slicing through dry objects',
  ],
  wrong: [
    'Dry pale rocks and posts meeting the water with no dark band',
    'Rain-soaked ground with puddles everywhere away from the water (that is wetness)',
    'Water changing color beneath the surface (that is water depth color)',
  ],
  searches:
    'waterline soaked damp tide line bank rocks dock wicking grounded coast edge lakeside shoreline capillary sheen',
  confusedWith: ['wetness', 'water-depth-color'],
  order: 42,
  picture: {
    kind: 'painted',
    still: 1.0,
    glsl: /* glsl */ `
float bankHeight(vec2 xz) {
  float shoreCurve = -0.82 + 0.48 * sin(xz.y * 0.55 + 0.6) - 0.34 * xz.y;
  float slope = clamp((shoreCurve - xz.x) * 0.40, -0.6, 1.35);
  float backSlope = clamp((-xz.y - 2.45 + 0.42 * sin(xz.x * 0.72)) * 0.36, -0.5, 1.1);
  float h = max(slope, backSlope) - 0.08;
  h += 0.05 * (fbm(xz * 1.4 + 2.1) - 0.5);
  h += 0.014 * (noise(xz * 14.0) - 0.5);
  return h;
}

float rockD(vec3 p, vec3 c, vec3 s, float r, float seed) {
  vec3 q = (p - c) / s;
  // Slightly angular weathered granite blockiness instead of a smooth ball
  float d = (length(q) - r) * min(s.x, min(s.y, s.z));
  float flatTop = (q.y - r * 0.78) * s.y;
  d = max(d, flatTop - 0.14);
  float strata = sin(p.y * 7.0 + fbm(p * 2.1 + seed) * 3.5) * 0.025;
  float n = fbm(p * 1.9 + seed) - 0.5;
  float n2 = noise(p * 6.0 + seed * 2.3) - 0.5;
  return d + 0.16 * n + 0.032 * n2 + strata;
}

float pilingsD(vec3 p) {
  // Main foreground dock piling (subtle organic timber, not fluted)
  vec3 q1 = p - vec3(1.14, 0.58, 0.62);
  float a1 = atan(q1.z, q1.x);
  float r1 = 0.225 + 0.008 * (noise(vec2(a1 * 3.5, q1.y * 1.2)) - 0.5);
  float post1 = cylinder(q1, r1, 0.96) - 0.016;

  // Back dock piling
  vec3 q2 = p - vec3(2.04, 0.54, -0.62);
  float a2 = atan(q2.z, q2.x);
  float r2 = 0.205 + 0.007 * (noise(vec2(a2 * 3.5 + 4.0, q2.y * 1.2)) - 0.5);
  float post2 = cylinder(q2, r2, 0.92) - 0.016;

  // Dock cross-beam and weathered deck plank resting high and dry on top
  vec3 qp = p - vec3(1.64, 1.24, 0.0);
  qp.xz *= turn(-0.62);
  float beam = box(qp, vec3(0.34, 0.072, 1.18), 0.016);

  return min(min(post1, post2), beam);
}

vec2 mapInfo(vec3 p) {
  float dBank = (p.y - bankHeight(p.xz)) * 0.72;
  vec2 res = vec2(dBank, 1.0);

  // Hero boulder on left-center, companion boulder on far-left, low stepping stone in foreground
  float b1 = rockD(p, vec3(-0.76, 0.44, 0.34), vec3(1.16, 0.92, 0.96), 0.80, 1.7);
  float b2 = rockD(p, vec3(-1.82, 0.22, 1.28), vec3(0.74, 0.58, 0.70), 0.62, 5.4);
  float b3 = rockD(p, vec3(0.22, 0.06, 1.38), vec3(0.56, 0.44, 0.48), 0.54, 9.1);
  float b4 = rockD(p, vec3(-1.38, 0.18, -0.95), vec3(0.92, 0.64, 0.78), 0.68, 12.6);
  float dRocks = min(min(b1, b2), min(b3, b4));
  if (dRocks < res.x) res = vec2(dRocks, 2.0);

  float dWood = pilingsD(p);
  if (dWood < res.x) res = vec2(dWood, 3.0);

  return res;
}

float map(vec3 p) {
  return mapInfo(p).x;
}

vec3 skyCol(vec3 way) {
  vec3 horizon = vec3(0.68, 0.80, 0.92);
  vec3 zenith = vec3(0.16, 0.40, 0.78);
  vec3 c = mix(horizon, zenith, smoothstep(-0.02, 0.68, way.y));
  vec3 sunDir = normalize(vec3(0.52, 0.56, 0.64));
  float sunAmt = max(dot(way, sunDir), 0.0);
  c += vec3(1.0, 0.92, 0.78) * (0.20 * pow(sunAmt, 8.0) + 0.65 * pow(sunAmt, 96.0));
  // Soft high clouds
  if (way.y > 0.03) {
    vec2 cuv = way.xz / (way.y + 0.25) * 1.1;
    float cl = smoothstep(0.52, 0.78, fbm(cuv + vec2(0.8, -0.3)));
    c = mix(c, vec3(0.94, 0.96, 0.98), cl * 0.45 * smoothstep(0.03, 0.24, way.y));
  }
  // Distant alpine mountain ridge across the lake
  float ang = atan(way.x, -way.z);
  float mtn = 0.075 + 0.075 * sin(ang * 2.7 + 0.5) + 0.045 * (fbm(vec2(ang * 5.2, 1.4)) - 0.5);
  if (way.y > 0.0 && way.y < mtn) {
    float snow = smoothstep(mtn - 0.035, mtn - 0.008, way.y + 0.025 * (noise(vec2(ang * 18.0, way.y * 30.0)) - 0.5));
    vec3 ridge = mix(vec3(0.22, 0.34, 0.48), vec3(0.76, 0.83, 0.90), snow * 0.42);
    c = mix(ridge, horizon, smoothstep(mtn, 0.0, way.y) * 0.40);
  }
  float trees = 0.032 + 0.018 * (noise(vec2(ang * 24.0, 3.1)) - 0.5);
  if (way.y > 0.0 && way.y < trees) {
    c = mix(vec3(0.11, 0.21, 0.20), horizon, 0.32);
  }
  return c;
}

vec3 shadeSolid(vec3 pos, vec3 n, vec3 way, float matId) {
  vec3 sunDir = normalize(vec3(0.52, 0.56, 0.64));
  float occ = occlusion(pos, n);
  float sh = shadow(pos + n * 0.015, sunDir, 0.14);

  // Realistic linear-space warm pale dry stone, wood, and pebble colors
  vec3 dryAlbedo;
  float dryRough = 0.92;
  float grainVar = 0.0;

  if (matId < 1.5) {
    // Warm pale pebble & gravel lakeside bank
    float peb = noise(pos.xz * 26.0) * 0.55 + noise(pos.xz * 58.0) * 0.45;
    float patchN = fbm(pos.xz * 2.4 + 3.0);
    dryAlbedo = mix(vec3(0.32, 0.28, 0.22), vec3(0.48, 0.43, 0.35), peb);
    dryAlbedo *= 0.85 + 0.28 * patchN;
    dryRough = 0.94;
  } else if (matId < 2.5) {
    // Weathered warm pale granite/limestone boulders
    float rockN = fbm(pos * 4.2 + 1.2);
    float fineN = noise(pos * 18.0);
    float crack = smoothstep(0.46, 0.50, abs(fbm(pos * 3.6 + 4.1) - 0.5));
    float lichen = smoothstep(0.60, 0.84, n.y) * smoothstep(0.54, 0.78, fbm(pos.xz * 3.5 + 7.0));
    dryAlbedo = mix(vec3(0.28, 0.26, 0.23), vec3(0.45, 0.41, 0.36), rockN);
    dryAlbedo *= (0.86 + 0.24 * fineN) * (0.84 + 0.16 * crack);
    dryAlbedo = mix(dryAlbedo, vec3(0.24, 0.29, 0.18), lichen * 0.35 * smoothstep(0.54, 0.88, pos.y));
    dryRough = 0.90;
  } else {
    // Sun-bleached weathered dock timber
    vec2 woodUv = vec2(atan(pos.z - 0.62, pos.x - 1.14) * 4.2 + pos.x * 2.2, pos.y * 1.2);
    float grain = noise(vec2(woodUv.x * 9.0, woodUv.y * 1.8)) * 0.6 + noise(vec2(woodUv.x * 26.0, woodUv.y * 3.5)) * 0.4;
    float split = smoothstep(0.86, 0.94, noise(vec2(woodUv.x * 16.0, woodUv.y * 0.7)));
    grainVar = noise(vec2(woodUv.x * 5.5, 2.7)) - 0.5;
    dryAlbedo = mix(vec3(0.28, 0.22, 0.15), vec3(0.45, 0.36, 0.26), grain);
    dryAlbedo *= 1.0 - 0.32 * split;
    dryRough = 0.88;
  }

  // Wet shoreline band: climbs ~35-44 cm above y = 0 with organic capillary wicking
  float wickNoise = 0.11 * (fbm(pos.xz * 2.5 + vec2(1.7, 3.9)) - 0.5)
                  + 0.05 * (noise(pos.xz * 8.5) - 0.5)
                  + 0.10 * grainVar;
  float wetTop = 0.44 + wickNoise;
  // Slightly wider capillary crawl on gentle pebble slopes
  if (matId < 1.5) wetTop += 0.04;

  float wet = smoothstep(wetTop + 0.13, wetTop - 0.07, pos.y) * on;
  float gloss = smoothstep(wetTop + 0.02, 0.06, pos.y) * on;

  // Deep darkening & richer saturation of porous stone, wood, and gravel when soaked
  vec3 wetTint = matId > 2.5 ? vec3(0.22, 0.17, 0.13) : vec3(0.22, 0.23, 0.25);
  vec3 albedo = dryAlbedo * mix(vec3(1.0), wetTint, wet);
  float rough = mix(dryRough, 0.08, gloss);

  // Direct sun + sky hemisphere ambient
  vec3 direct = shine(n, way, sunDir, albedo, 0.0, rough) * vec3(1.30, 1.22, 1.10) * (0.12 + 0.88 * sh);
  vec3 ambSky = mix(vec3(0.14, 0.22, 0.28), vec3(0.42, 0.58, 0.82), 0.5 + 0.5 * n.y);
  vec3 col = direct + albedo * ambSky * (0.32 + 0.68 * occ) * 0.58;

  // Physically grounded Fresnel sky sheen + tight glossy water-film reflection in the wet band
  vec3 rWay = reflect(way, n);
  float nv = max(dot(n, -way), 0.0);
  float fres = 0.03 + 0.97 * pow(1.0 - nv, 4.0);
  vec3 wetSpec = skyCol(rWay) * fres * (0.35 + 0.65 * occ);
  // Subtle crisp sun-glint film highlight on wet curved faces
  vec3 h = normalize(sunDir - way);
  float glint = pow(max(dot(n, h), 0.0), 72.0) * sh;
  col += (wetSpec * 0.95 + vec3(0.95, 0.96, 1.0) * glint * 0.55) * gloss;

  return col;
}

vec3 picture(vec2 p) {
  vec3 from = vec3(0.08, 1.18, 4.35);
  vec3 at = vec3(0.02, 0.44, 0.15);
  vec3 way = ray(p, from, at, 1.82);

  float tSolid = march(from, way, 22.0);
  float tWater = way.y < -0.0005 ? -from.y / way.y : -1.0;

  // Hit solid above water
  if (tSolid > 0.0 && (tWater < 0.0 || tSolid < tWater)) {
    vec3 pos = from + way * tSolid;
    vec3 n = normalAt(pos);
    float matId = mapInfo(pos).y;
    vec3 col = shadeSolid(pos, n, way, matId);
    float haze = smoothstep(8.5, 22.0, tSolid);
    return mix(col, skyCol(way), haze * 0.62);
  }

  // Hit calm lake water surface (identical in both without and with)
  if (tWater > 0.0 && tWater < 45.0) {
    vec3 wp = from + way * tWater;
    // Gentle lake ripples
    vec2 wuv = wp.xz * 2.8;
    float r1 = noise(wuv + vec2(time * 0.25, -time * 0.18)) - 0.5;
    float r2 = noise(wuv * 2.4 - vec2(time * 0.32, time * 0.22)) - 0.5;
    vec3 wn = normalize(vec3((r1 * 0.030 + r2 * 0.018), 1.0, (r2 * 0.030 - r1 * 0.018)));

    vec3 rWay = reflect(way, wn);
    vec3 refl = skyCol(rWay);

    // Subtle reflection darkening where nearby rocks and pilings stand over the water
    float nearObj = map(vec3(wp.x, 0.28, wp.z));
    float reflShadow = smoothstep(-0.15, 0.55, nearObj);
    refl *= mix(0.40, 1.0, reflShadow);

    vec3 sunDir = normalize(vec3(0.52, 0.56, 0.64));
    float sh = shadow(wp + vec3(0.0, 0.03, 0.0), sunDir, 0.16);
    float fres = 0.06 + 0.88 * pow(1.0 - max(dot(wn, -way), 0.0), 4.0);

    // Calm alpine lake water body color
    float shallow = smoothstep(0.65, -0.05, nearObj);
    vec3 deepCol = vec3(0.035, 0.14, 0.22);
    vec3 shallowCol = vec3(0.075, 0.21, 0.24);
    vec3 body = mix(deepCol, shallowCol, shallow * 0.7) * (0.45 + 0.55 * sh);

    vec3 col = mix(body, refl, fres * 0.82);

    // Subtle sun sparkle on ripples
    vec3 h = normalize(sunDir - way);
    float spark = pow(max(dot(wn, h), 0.0), 160.0) * sh;
    col += vec3(1.0, 0.94, 0.84) * spark * 0.9;

    // Gentle atmospheric blend toward far horizon
    float distFade = smoothstep(10.0, 42.0, tWater);
    return mix(col, skyCol(vec3(way.x, max(way.y, 0.01), way.z)), distFade * 0.72);
  }

  return skyCol(way);
}
`,
  },
});
