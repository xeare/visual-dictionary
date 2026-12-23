import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Synthwave',
  summary: 'Glowing neon grid and sliced sunset',
  meaning:
    'A 1980s retro-futuristic style built around a glowing magenta-and-cyan perspective grid rushing toward a low horizon beneath a giant horizontally sliced sunset. Glossy black silhouettes catch electric neon rim lights under a starry violet sky.',
  ask: 'Use a 1980s synthwave style: starry indigo sky, giant sunset with 6 horizontal slices, glowing magenta-cyan perspective grid, and glossy black chrome silhouettes with neon rims, not hollow wireframe or color grading.',
  right: [
    'Glowing magenta-and-cyan perspective grid rushing cleanly toward a low horizon',
    'Giant golden-to-magenta sunset disc cut by crisp horizontal slices near the bottom',
    'Glossy black chrome silhouettes with electric neon rim highlights under a starry indigo sky',
  ],
  wrong: [
    'Hollow see-through triangle meshes with no solid silhouettes or sunset mood (that is wireframe)',
    'Soft halos around bright lamps in an ordinary scene (that is bloom)',
    'A pink-and-teal tint over a normal landscape without a neon grid or sliced sun (that is color grading)',
  ],
  searches:
    'outrun 80s retrowave vaporwave neon grid laser horizon chrome arcade retrofuturism miami sunset magenta cyan synth futuristic nostalgic',
  confusedWith: ['wireframe', 'bloom', 'color-grading', 'vaporwave', 'vector-arcade'],
  order: 112,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
// Sharp piecewise-linear triangle wave for angular low-poly mountain silhouettes.
float triWave(float x) {
  return 1. - 2. * abs(fract(x) - .5);
}

// Two-layer angular low-poly mountain ridge profile framing a central valley gap.
vec2 mountainRidge(float sx) {
  float valleyBack = smoothstep(.14, .56, abs(sx));
  float valleyFront = smoothstep(.26, .68, abs(sx));
  float back =
    (.11 * triWave(sx * 1.15 + .18) +
      .085 * triWave(sx * 2.35 - .42) +
      .042 * triWave(sx * 4.7 + .71)) *
    valleyBack;
  float front =
    (.095 * triWave(sx * 1.45 - .63) +
      .062 * triWave(sx * 3.1 + .25) +
      .028 * triWave(sx * 6.2 - .15)) *
    valleyFront;
  return vec2(back, front);
}

// Starfield in two scales for the upper night sky.
vec3 starLayer(vec2 q, float density, float seed) {
  vec2 cell = floor(q), f = fract(q) - .5;
  float r = hash(cell + seed);
  if (r > density) return vec3(0.);
  vec2 pos = (vec2(hash(cell + seed + 4.1), hash(cell + seed + 9.3)) - .5) * .76;
  float k = hash(cell + seed + 13.7);
  float d = length(f - pos);
  float size = .038 + .082 * k * k;
  float twinkle = .84 + .16 * sin(time * (1.8 + 3.2 * k) + r * 60.);
  vec3 tint = mix(vec3(.72, .90, 1.), vec3(1., .68, .94), hash(cell + seed + 21.2));
  return tint * (smoothstep(size, size * .22, d) * (.7 + 1.8 * k * k) + .18 * k * k * exp(-d * 9.5)) * twinkle;
}

// Sky + giant sun (plain in without, sliced blazing sunset + stars in with).
vec3 paintSky(vec3 way, bool reflectPass) {
  float sy = max(way.y, 0.);
  float sx = way.x / max(-way.z, .12);

  // Base sky gradient: plain daylight vs deep velvet indigo-to-violet synthwave twilight
  vec3 daySky = mix(vec3(.56, .66, .74), vec3(.22, .40, .64), smoothstep(0., .58, sy));
  vec3 synthSky = mix(vec3(.19, .012, .20), vec3(.036, .005, .105), smoothstep(0., .26, sy));
  synthSky = mix(synthSky, vec3(.003, .001, .022), smoothstep(.20, .66, sy));
  vec3 c = mix(daySky, synthSky, on);

  // Giant low sun centered directly above the highway vanishing point
  vec2 sunPos = vec2(0., .225);
  float sunR = .295;
  // Same flat projection as sx, so the disc stays round
  float sunY = max(way.y, 0.) / max(-way.z, .12);
  float sunDist = length(vec2(sx, sunY) - sunPos);
  float sunMask = smoothstep(sunR + .0035, sunR - .0035, sunDist);

  // Stars in upper sky (only in synthwave mode, never inside the sun disc)
  if (on > .5 && !reflectPass) {
    vec2 sp = vec2(sx, sy);
    float starVis = smoothstep(.08, .36, sy) * (1. - sunMask);
    vec3 st = starLayer(sp * 22., .19, 1.3) * 1.05 + starLayer(sp * 46. + 7.2, .14, 5.7) * .68;
    c += st * starVis;
  }

  // Horizon atmosphere & outer radial sun halo (kept outside the sun so horizontal slices stay crisp and deep)
  if (on > .5) {
    float outsideSun = smoothstep(sunR - .012, sunR + .024, sunDist);
    float sunGlow = exp(-max(sunDist - sunR, 0.) * 6.8) * outsideSun;
    float tightGlow = exp(-max(sunDist - sunR, 0.) * 19.) * outsideSun;
    c += vec3(1.15, .10, .55) * sunGlow * .52 + vec3(1.35, .52, .18) * tightGlow * .42;
    float horizGlow = exp(-sy * 17.) * mix(.38, 1., outsideSun);
    c += mix(vec3(.88, .06, .58), vec3(.06, .68, 1.05), smoothstep(.35, 1.15, abs(sx))) * horizGlow * .55;
  } else {
    float dayGlow = exp(-max(sunDist - sunR, 0.) * 5.5);
    c += vec3(.32, .30, .22) * dayGlow * .35;
  }

  // Sun disc fill: plain pale daylight disc vs blazing golden-to-magenta sliced Outrun sun
  if (sunMask > .001) {
    vec3 daySun = mix(vec3(1.05, .96, .72), vec3(1.15, 1.08, .86), smoothstep(0., .45, sunY));
    float tSun = clamp((sunY + .01) / (sunPos.y + sunR), 0., 1.);
    vec3 synthSun = mix(vec3(1.45, .02, .72), vec3(2.25, .18, .22), smoothstep(.03, .42, tSun));
    synthSun = mix(synthSun, vec3(2.45, .88, .06), smoothstep(.38, .72, tSun));
    synthSun = mix(synthSun, vec3(2.55, 2.05, .28), smoothstep(.68, .98, tSun));

    // Six crisp horizontal cutout slices widening toward the horizon, revealing dark indigo-violet sky
    float sliceOpen = 1.;
    if (on > .5) {
      for (int i = 0; i < 6; i++) {
        float fi = float(i);
        float cy = .216 - fi * .0365;
        float hw = .0048 + fi * .00245;
        sliceOpen *= smoothstep(hw - .0016, hw + .0016, abs(sunY - cy));
      }
      // Deep velvet purple sky inside the slice gaps so the cutout bars read razor-sharp at card size
      vec3 sliceGapSky = mix(vec3(.075, .006, .135), vec3(.032, .004, .085), smoothstep(0., .24, sunY));
      c = mix(c, sliceGapSky, sunMask * (1. - sliceOpen) * .82);
    }
    vec3 sunCol = mix(daySun, synthSun, on);
    c = mix(c, sunCol, sunMask * sliceOpen);
  }

  // Two-layer angular low-poly mountains along both sides of the horizon
  vec2 ridges = mountainRidge(sx);
  float backH = ridges.x;
  float frontH = ridges.y;

  // Back mountain range
  float backMask = smoothstep(.0035, -.0035, sy - backH);
  if (backMask > .001) {
    float slope = mountainRidge(sx + .012).x - mountainRidge(sx - .012).x;
    float facet = smoothstep(-.018, .018, slope);
    vec3 dayBack = mix(vec3(.24, .29, .34), vec3(.36, .39, .41), facet);
    dayBack = mix(dayBack, vec3(.46, .54, .62), .32);

    vec3 synthBack = mix(vec3(.016, .005, .048), vec3(.048, .012, .115), facet);
    float rim = smoothstep(.014, .0, abs(sy - backH));
    synthBack += vec3(1.55, .12, .88) * rim * 1.15;
    synthBack += vec3(.45, .04, .30) * smoothstep(.52, .14, abs(sx)) * smoothstep(backH, 0., sy) * .30;
    c = mix(c, mix(dayBack, synthBack, on), backMask);
  }

  // Front flanking mountain range with crisp faceted slopes & cyan/pink neon ridge edges
  float frontMask = smoothstep(.003, -.003, sy - frontH);
  if (frontMask > .001) {
    float slope = mountainRidge(sx + .01).y - mountainRidge(sx - .01).y;
    float facet = smoothstep(-.014, .014, slope);
    float slopeDir = slope >= 0. ? 1. : -1.;
    float subFacet = smoothstep(.42, .58, triWave(sx * 4.4 + slopeDir * sy * 7.2));
    vec3 dayFront = mix(vec3(.18, .17, .16), vec3(.32, .29, .24), facet * .75 + subFacet * .25);
    dayFront = mix(dayFront, vec3(.44, .50, .56), smoothstep(.18, 0., sy) * .18);

    vec3 synthFront = mix(vec3(.006, .003, .020), vec3(.024, .010, .064), facet * .7 + subFacet * .3);
    // Crisp neon cyan-to-magenta rim highlight tracing the angular crest
    float rim = smoothstep(.011, .0, abs(sy - frontH));
    vec3 rimCol = mix(vec3(1.6, .10, .88), vec3(.10, 1.55, 2.05), smoothstep(.32, .86, abs(sx)));
    synthFront += rimCol * rim * 1.45;
    c = mix(c, mix(dayFront, synthFront, on), frontMask);
  }

  return c;
}

// 3D SDF for a sleek 1980s low-poly wedge sports car driving straight toward the horizon.
const vec3 CAR_POS = vec3(0., 0., .35);

float carSdf(vec3 p) {
  vec3 q = p - CAR_POS;
  vec3 s = vec3(abs(q.x), q.y, q.z);

  // Lower angular wedge chassis with crisp ground clearance so wide rear tires show clearly
  float bodyTop = .445 + .035 * q.z;
  float bodyBot = .165;
  float bodyW = .78 - .14 * abs(q.y - .30) - .05 * max(-q.z, 0.);
  float body = box(vec3(s.x, q.y - .5 * (bodyTop + bodyBot), q.z), vec3(bodyW, .5 * (bodyTop - bodyBot), 1.15), .02) * .76;

  // Tapered fastback greenhouse cabin
  float ch = clamp((q.y - .41) / .31, 0., 1.);
  float cabW = mix(.63, .44, ch);
  float cabRear = mix(.82, .22, ch);
  float cabFront = mix(-.60, -.26, ch);
  float cabin = box(
    vec3(s.x, q.y - .565, q.z - .5 * (cabRear + cabFront)),
    vec3(cabW, .155, .5 * (cabRear - cabFront)),
    .018
  ) * .72;

  // Iconic wide 80s rear spoiler wing + endplates + twin struts
  float wingBlade = box(vec3(s.x, q.y - .625, q.z - 1.02), vec3(.77, .022, .125), .005);
  float wingEnds = box(vec3(s.x - .76, q.y - .565, q.z - 1.02), vec3(.02, .085, .135), .004);
  float wingStruts = box(vec3(s.x - .48, q.y - .525, q.z - 1.01), vec3(.032, .095, .085), .004);

  // Wide rear and front tires firmly planted on the highway
  float rearTire = max(length(vec2(q.y - .195, q.z - .72)) - .195, abs(s.x - .62) - .15);
  float frontTire = max(length(vec2(q.y - .185, q.z + .74)) - .185, abs(s.x - .59) - .12);

  float d = min(body, cabin);
  d = min(d, min(wingBlade, min(wingEnds, wingStruts)));
  return min(d, min(rearTire, frontTire));
}

float map(vec3 p) {
  return carSdf(p);
}

// Fast ray-sphere test so we only raymarch pixels near the car.
float marchCar(vec3 from, vec3 way) {
  vec3 oc = from - (CAR_POS + vec3(0., .38, 0.));
  float b = dot(oc, way);
  float c = dot(oc, oc) - 2.35;
  float disc = b * b - c;
  if (disc < 0.) return -1.;
  float tMin = max(-b - sqrt(disc), .05);
  float tMax = -b + sqrt(disc);
  if (tMax < 0.) return -1.;
  float t = tMin;
  for (int i = zero; i < 64; i++) {
    float d = carSdf(from + way * t);
    if (d < .0014) return t;
    t += d * .9;
    if (t > tMax) break;
  }
  return -1.;
}

// Filtered anti-aliased neon grid line + soft glow halo (smoothly attenuated before horizon aliasing).
vec2 gridContribution(float coord, float halfWidth, float pxWidth) {
  float d = abs(fract(coord + .5) - .5);
  float fadeCore = smoothstep(.34, .055, pxWidth);
  float fadeHalo = smoothstep(.42, .055, pxWidth);
  float core = smoothstep(halfWidth + pxWidth * 1.15, max(halfWidth - pxWidth * .45, 0.), d) * fadeCore;
  float halo = exp(-d / max(.09, pxWidth * 1.6)) * fadeHalo;
  return vec2(core, halo);
}

vec3 shadeCar(vec3 at, vec3 n, vec3 way) {
  vec3 q = at - CAR_POS;
  vec3 sunDir = normalize(vec3(.22, .62, .75));
  float ax = abs(q.x);

  // Identify car zones: tires, rear fascia & taillight bar, louvered rear glass, body chrome/paint
  bool isTire = q.y < .19 && ax > .44 && (abs(q.z - .72) < .24 || abs(q.z + .74) < .24);
  bool isRearFace = q.z > 1.07 && n.z > .55;
  bool isTailPanel = isRearFace && q.y > .235 && q.y < .395 && ax < .72;
  bool isTailLight = isRearFace && q.y > .278 && q.y < .355 && ax < .68;
  bool isPlate = isRearFace && q.y > .26 && q.y < .362 && ax < .16;
  bool isRearGlass = q.y > .44 && q.z > .20 && q.z < .88 && n.z > .30 && ax < .54;

  // Daylight matte gray sports car (without)
  vec3 dayCol;
  if (isTire) {
    dayCol = vec3(.042, .045, .050);
  } else if (isTailLight && !isPlate) {
    dayCol = vec3(.34, .065, .065);
  } else if (isTailPanel) {
    dayCol = isPlate ? vec3(.48, .50, .52) : vec3(.07, .075, .082);
  } else if (isRearGlass) {
    float louver = step(.45, fract(q.y * 22.));
    dayCol = mix(vec3(.08, .09, .11), vec3(.14, .16, .19), louver);
  } else {
    dayCol = vec3(.36, .39, .43);
  }
  vec3 dayLit =
    dayCol * (vec3(.92, .90, .84) * max(dot(n, sunDir), 0.) * .85 + vec3(.36, .44, .55) * (.55 + .45 * n.y)) +
    shine(n, way, sunDir, vec3(.8), .05, .42) * .22;

  if (on < .5) return dayLit;

  // Synthwave sleek glossy black-chrome body + razor-sharp electric cyan/magenta rim highlights
  vec3 refl = reflect(way, n);
  vec3 env = paintSky(vec3(refl.x, max(refl.y, .001), min(refl.z, -.2)), true);
  // Crisp metallic chrome horizon band reflecting neon magenta grid below and indigo sunset above
  vec3 chromeHorizon = mix(vec3(.02, .004, .048), vec3(.95, .08, .65), smoothstep(-.02, -.22, refl.y) * .55);
  vec3 chromeEnv = mix(chromeHorizon, env * .65, smoothstep(-.03, .05, refl.y));

  float fres = pow(1. - max(dot(n, -way), 0.), 3.4);
  float sideRim = smoothstep(.42, .94, abs(n.x)) * (.25 + 1.35 * fres);
  float topEdge = smoothstep(.65, .98, n.y) * pow(1. - abs(n.y * way.y), 2.) * .42;

  vec3 synthCol;
  if (isTire) {
    synthCol = vec3(.006, .004, .014) + vec3(.18, .03, .28) * fres * .30;
  } else if (isTailLight && !isPlate) {
    // Blazing horizontal slatted 80s neon taillight bar
    float slats = .72 + .28 * smoothstep(.18, .42, abs(fract(q.y * 42.) - .5));
    float outerBrake = smoothstep(.24, .58, ax);
    vec3 barCol = mix(vec3(2.3, .09, .54), vec3(3.0, .16, .05), outerBrake);
    synthCol = barCol * slats;
  } else if (isTailPanel) {
    synthCol = isPlate
      ? vec3(.06, .75, 1.05) * .48
      : vec3(.008, .003, .018) + vec3(1.15, .06, .35) * smoothstep(.065, 0., abs(q.y - .315)) * .52;
  } else if (isRearGlass) {
    float louver = smoothstep(.32, .52, fract(q.y * 22.));
    synthCol = mix(vec3(.006, .003, .018), vec3(.03, .015, .07) + vec3(.10, .82, 1.35) * .28, louver);
  } else {
    // Deep glossy black liquid-chrome silhouette with crisp neon rim highlights
    vec3 baseChrome = vec3(.009, .005, .024) + chromeEnv * (.16 + .88 * fres);
    // Razor-sharp electric cyan rim along upper edges, fenders, and rear spoiler lip
    float spoilerLip = smoothstep(.018, 0., abs(q.y - .647)) * smoothstep(.90, 1.12, q.z);
    float roofRim = smoothstep(.024, 0., abs(q.y - .715)) * smoothstep(-.2, .35, q.z);
    vec3 rimCyan = vec3(.12, 1.45, 2.2) * (sideRim + topEdge * .55 + spoilerLip * 1.45 + roofRim * 1.15);
    vec3 rimPink = vec3(1.55, .10, .88) * smoothstep(.36, .16, q.y) * (.18 + .95 * fres);
    synthCol = baseChrome + rimCyan + rimPink;
  }

  return synthCol;
}

vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.12, 4.2);
  vec3 target = vec3(0., 1.72, -10.);
  float zoom = 1.48;
  vec3 way = ray(p, from, target, zoom);

  // Start with the sky (sun + mountains + stars)
  vec3 col = paintSky(way, false);

  // Exact analytic flat ground plane (y = 0)
  float tGround = way.y < -.0008 ? -from.y / way.y : 1e5;
  if (tGround < 260.) {
    vec3 gp = from + way * tGround;
    float roadHalf = 1.84;
    bool onRoad = abs(gp.x) < roadHalf;

    // Soft ambient shadow directly underneath the car
    vec2 carDx = (gp.xz - CAR_POS.xz) / vec2(.88, 1.32);
    float carShadow = smoothstep(1.18, .48, length(carDx));

    if (on < .5) {
      // Plain matte daytime desert plain & ordinary gray asphalt road
      float grit = noise(gp.xz * .65) * .12 + noise(gp.xz * 2.4) * .05;
      vec3 plainCol = vec3(.34, .31, .26) + grit * vec3(.08, .07, .05);
      vec3 roadCol = vec3(.19, .20, .215) + grit * .04;
      // Plain subtle road edge lines & dashed center line
      float edgeLine = smoothstep(.07, .02, abs(abs(gp.x) - (roadHalf - .12)));
      float dash = smoothstep(.05, .015, abs(gp.x)) * step(.42, fract((gp.z - time * 3.5) * .35));
      roadCol = mix(roadCol, vec3(.48, .48, .46), max(edgeLine * .55, dash * .45));
      vec3 gCol = onRoad ? roadCol : plainCol;
      gCol *= 1. - carShadow * .62;
      // Mild daylight distance haze toward horizon
      float haze = smoothstep(10., 110., tGround);
      col = mix(gCol, vec3(.54, .64, .72), haze * .88);
    } else {
      // Synthwave glossy dark reflective obsidian plain + blazing magenta & cyan perspective grid
      float microRough = (noise(vec2(gp.x * 3.2, gp.z * 9.5)) - .5) * .018;
      vec3 reflWay = normalize(vec3(way.x, max(-way.y + microRough, .002), way.z));
      vec3 skyRefl = paintSky(reflWay, true);
      float fresGround = .12 + .42 * pow(1. - clamp(-way.y, 0., 1.), 3.2);
      vec3 gCol = vec3(.008, .003, .024) + skyRefl * fresGround * (onRoad ? .34 : .22);

      // Glossy red-magenta taillight reflection streaks & subtle cyan underglow right behind/under the car
      vec2 tailOff = gp.xz - (CAR_POS.xz + vec2(0., 1.22));
      float tailRefl = exp(-pow(tailOff.x * 1.55, 2.)) * exp(-max(tailOff.y, 0.) * 1.35) * smoothstep(-.18, .10, tailOff.y);
      gCol += vec3(1.65, .07, .38) * tailRefl * .68;
      gCol += vec3(.06, .85, 1.30) * exp(-dot(carDx, carDx) * 1.5) * .20;
      gCol *= 1. - carShadow * .58;

      // Analytic pixel footprint on the ground plane for crisp, moire-free perspective grid
      float cellX = .92;
      float cellZ = 1.15;
      float pxWorldX = tGround * .0038 / zoom;
      float pxWorldZ = pxWorldX / max(-way.y, .022);

      vec2 gx = gridContribution(gp.x / cellX, .025, pxWorldX / cellX);
      vec2 gz = gridContribution((gp.z - time * 3.2) / cellZ, .023, pxWorldZ / cellZ);

      // Electric cyan highway shoulder rails at |x| = 2 * cellX, blazing magenta grid everywhere
      float isShoulder = smoothstep(.24, .06, abs(abs(gp.x) - roadHalf));
      vec3 lineHueX = mix(vec3(2.05, .08, 1.22), vec3(.12, 1.85, 2.35), isShoulder);
      vec3 haloHueX = mix(vec3(1.15, .04, .75), vec3(.05, .95, 1.45), isShoulder);

      float laneBoost = onRoad ? mix(.45, 1.30, isShoulder) : 1.08;
      vec3 gridLight =
        lineHueX * gx.x * 1.18 * laneBoost +
        haloHueX * gx.y * .40 * laneBoost +
        vec3(1.95, .09, 1.18) * gz.x * (onRoad ? .82 : 1.08) +
        vec3(1.05, .04, .68) * gz.y * (onRoad ? .28 : .38);

      // White-hot intersections where grid lines cross
      float crossHot = gx.x * gz.x;
      gridLight += vec3(.95, .78, 1.15) * crossHot * .78;

      gCol += gridLight;

      // Glowing magenta-cyan energy mist smoothly meeting the horizon line
      float distMist = smoothstep(13., 78., tGround);
      vec3 horizMist = mix(vec3(.92, .08, .62), vec3(.08, .68, 1.15), smoothstep(.35, 1.1, abs(way.x / max(-way.z, .12))));
      col = mix(gCol, horizMist * .74, distMist * .84);
    }
  }

  // Raymarch the mid-ground 80s wedge sports car (exact same geometry in both without and with)
  float tCar = marchCar(from, way);
  if (tCar > 0. && tCar < tGround) {
    vec3 at = from + way * tCar;
    vec3 n = normalAt(at);
    col = shadeCar(at, n, way);
  }

  // Subtle horizontal bloom bleed from the car's blazing neon taillights onto the surrounding air (with only)
  if (on > .5) {
    vec3 tailCenter = CAR_POS + vec3(0., .32, 1.16);
    vec3 toTail = normalize(tailCenter - from);
    float tailAngleX = (way.x / max(-way.z, .1)) - (toTail.x / max(-toTail.z, .1));
    float tailAngleY = way.y - toTail.y;
    float barGlow = exp(-pow(max(abs(tailAngleX) - .14, 0.) * 11., 2.)) * exp(-pow(tailAngleY * 26., 2.));
    col += vec3(1.35, .07, .42) * barGlow * .36;
  }

  return col;
}
`,
  },
});
