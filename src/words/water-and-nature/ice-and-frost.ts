import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Ice and frost',
  summary: 'Cracked blue ice and feathery frost',
  meaning:
    'Water freezes into thick, translucent pale-blue ice laced with white internal cracks and trapped air bubbles, while feathery crystalline frost creeps across nearby cold edges and corners.',
  ask: 'Add ice and frost: freeze water into translucent pale-blue ice with sharp white internal cracks and bubbles, and creep feathery frost crystals along cold edges and corners, not powdery snow or clear glass.',
  right: [
    'Translucent pale-blue ice shows bright white cracks and bubbles at depth',
    'Feathery white-blue frost crystals creep inward along cold stone rims and corners',
    'Sharp specular glints catch the frozen surface and crystal needles',
  ],
  wrong: [
    'Soft powdery white blankets resting only on upward faces (that is snow cover)',
    'Perfectly clear, uncracked glass with no internal fractures (that is transmission)',
    'Flat pale-blue paint with no depth, cracks, or crystalline frost edges',
  ],
  searches:
    'frozen glacier crystalline cracks winter cold rime freeze icy frostbite chill hoarfrost crystals iceberg pond fracture',
  confusedWith: ['snow-cover', 'transmission', 'frosted-glass', 'frozen-solid', 'slippery-ice', 'mycelium'],
  order: 85,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec2 voronoiCrack(vec2 x) {
  vec2 n = floor(x), f = fract(x);
  vec2 mg = vec2(0.), mr = vec2(0.);
  float md = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = vec2(hash(n + g), hash(n + g + vec2(17.3, 31.7)));
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) { md = d; mr = r; mg = g; }
    }
  }
  md = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = mg + vec2(float(i), float(j));
      vec2 o = vec2(hash(n + g), hash(n + g + vec2(17.3, 31.7)));
      vec2 r = g + o - f;
      if (dot(mr - r, mr - r) > 0.0001) {
        md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
      }
    }
  }
  return vec2(md, hash(n + mg));
}

float basinInner(vec2 xz) {
  return box(xz - vec2(0., .08), vec2(1.52, 1.12), .36);
}

float rockSdf(vec3 p) {
  vec3 q = p - vec3(-.58, -.02, .16);
  q.xz *= turn(.38);
  float d = box(q, vec3(.34, .21, .27), .14);
  d += (fbm(q * 4.5 + 3.1) - .5) * .055;
  return d * .88;
}

float map(vec3 p) {
  // Carved dark stone basin rim surrounding the pond
  float inner = basinInner(p.xz);
  float outer = box(p.xz - vec2(0., .08), vec2(2.45, 1.92), .48);
  float rim2d = max(outer, -inner);
  // Subtle coping block height modulation
  float topY = .24 + .012 * (noise(p.xz * 3.5) - .5);
  vec2 rimV = vec2(rim2d, abs(p.y + .26) - (.26 + topY));
  float rim = length(max(rimV, 0.)) + min(max(rimV.x, rimV.y), 0.) - .032;

  // Two carved stone corner piers at the back of the pond
  vec3 pL = p - vec3(-1.58, .34, -1.06);
  vec3 pR = p - vec3(1.58, .34, -1.06);
  float pierL = min(box(pL, vec3(.26, .42, .26), .028), box(pL - vec3(0., .42, 0.), vec3(.30, .055, .30), .02));
  float pierR = min(box(pR, vec3(.26, .42, .26), .028), box(pR - vec3(0., .42, 0.), vec3(.30, .055, .30), .02));

  // Surrounding cold ground outside the rim
  float ground = p.y + .06;
  float stone = min(min(rim, min(pierL, pierR)), ground);
  // Subtle micro-chisel stone relief
  stone += (noise(p * 11.) - .5) * .006;

  // Half-submerged dark boulder in the pond
  return min(stone, rockSdf(p));
}

vec3 alpineSky(vec3 way) {
  float h = clamp(way.y, 0., 1.);
  vec3 sky = mix(vec3(.52, .64, .76), vec3(.14, .24, .42), smoothstep(0., .55, h));
  // Crisp cold winter sun glow upper-left
  vec3 sunDir = normalize(vec3(-.55, .48, -.68));
  float sd = max(dot(way, sunDir), 0.);
  sky += vec3(.85, .92, 1.0) * (pow(sd, 14.) * .24 + pow(sd, 120.) * .55);

  // Distant cold alpine mountain silhouette
  float ang = atan(way.x, -way.z);
  float m1 = .11 + .095 * abs(sin(ang * 3.1 + .5)) + .045 * noise(vec2(ang * 9.0, 1.5));
  float m2 = .065 + .055 * abs(sin(ang * 5.2 - 1.1)) + .025 * noise(vec2(ang * 14.0, 4.2));
  if (way.y < m1) {
    float ridge = smoothstep(m1 - .012, m1, way.y);
    vec3 peakCol = mix(vec3(.13, .19, .28), vec3(.30, .40, .52), smoothstep(.04, m1, way.y));
    sky = mix(peakCol, sky, ridge);
  }
  if (way.y < m2) {
    vec3 nearPeak = mix(vec3(.09, .14, .22), vec3(.18, .25, .36), smoothstep(0., m2, way.y));
    sky = mix(nearPeak, sky, smoothstep(m2 - .008, m2, way.y));
  }
  return sky;
}

// Layered trapped air bubbles inside ice
float iceBubbles(vec2 uv, float scale, float seed) {
  vec2 g = uv * scale;
  vec2 id = floor(g), f = fract(g) - .5;
  float h1 = hash(id + seed);
  if (h1 < .64) return 0.;
  vec2 off = (vec2(hash(id + seed + 13.1), hash(id + seed + 29.7)) - .5) * .62;
  float r = .05 + .09 * hash(id + seed + 47.3);
  return smoothstep(r, r * .25, length(f - off));
}

// Feathery dendritic crystalline frost pattern
float frostCrystals(vec3 p, float edgeProx) {
  // Multi-scale domain-warped ridged pattern for feathery fern-like dendrites
  vec2 uv = p.xz * 4.8 + p.y * vec2(3.2, -2.6);
  vec2 warp = vec2(fbm(uv * 1.3 + 2.1), fbm(uv * 1.3 + 7.4)) - .5;
  vec2 w = uv + warp * 1.15;

  float r1 = 1. - abs(noise(w * 2.4) * 2. - 1.);
  float r2 = 1. - abs(noise(w * 5.8 + 4.3) * 2. - 1.);
  float r3 = 1. - abs(noise(w * 12.5 - 2.1) * 2. - 1.);
  float fern = pow(r1, 2.2) * .52 + pow(r2, 2.6) * .35 + pow(r3, 3.0) * .25;

  // Radiating crystal spikes
  float needles = pow(1. - abs(sin((w.x * 3.8 + w.y * 2.9) + fbm(w * 2.0) * 6.0)), 3.2);
  float pattern = clamp(fern * .85 + needles * .32, 0., 1.);

  // Frost grows inward from cold edges/waterline, breaking into feathery tendrils
  float mask = smoothstep(.18, .72, edgeProx * 1.15 + pattern * .62 - .36);
  return mask;
}

vec3 shadeStone(vec3 at, vec3 n, vec3 way, vec3 light) {
  float seen = shadow(at + n * .012, light, .14);
  float open = occlusion(at, n);

  // Carved dark cold slate stone with natural variation
  float grain = fbm(at * 7.5 + 1.3);
  float fine = noise(at * 34.);
  vec3 slateA = vec3(.11, .14, .18);
  vec3 slateB = vec3(.21, .25, .30);
  vec3 col = mix(slateA, slateB, grain) * (.86 + .28 * fine);

  // Masonry coping block seams strictly on the raised stone rim (never on the ground behind)
  float innerD = basinInner(at.xz);
  float outerD = box(at.xz - vec2(0., .08), vec2(2.45, 1.92), .48);
  float onRim = step(.02, innerD) * step(outerD, .04) * smoothstep(.02, .10, at.y) * smoothstep(.32, .25, at.y);
  float seamA = smoothstep(.018, .004, abs(fract(at.x * 1.15 + .5) - .5));
  float seamB = smoothstep(.018, .004, abs(fract(at.z * 1.15 + .5) - .5));
  float seam = max(seamA, seamB) * onRim;
  col *= 1. - seam * .48;

  // Cold daylight + sky ambient on bare slate stone
  vec3 lit = col * (vec3(.22, .30, .42) * (.55 + .45 * n.y) * open + vec3(.95, .98, 1.05) * max(dot(n, light), 0.) * seen * .94);
  lit += shine(n, way, light, col, 0., .68) * seen * .20;

  if (on > .5) {
    // Edge proximity: pond waterline rim, stone corners, pier edges, rock waterline, and rim seams
    float dWater = abs(at.y);
    float dInner = abs(innerD);
    float waterlineProx = smoothstep(.56, .0, dInner) * smoothstep(.36, -.02, dWater) * step(outerD, .06);
    float rockProx = smoothstep(.22, .0, rockSdf(at) + .035) * smoothstep(.24, -.02, dWater);
    // Corner/edge proximity strictly on pier corners & caps (leaving pier wall centers dark slate)
    vec3 pL = abs(at - vec3(-1.58, .34, -1.06));
    vec3 pR = abs(at - vec3(1.58, .34, -1.06));
    float pLBox = step(max(pL.x, pL.z), .34) * step(.16, at.y);
    float pRBox = step(max(pR.x, pR.z), .34) * step(.16, at.y);
    float pLCorn = smoothstep(.14, .0, abs(pL.x - .26) + abs(pL.z - .26)) * pLBox;
    float pRCorn = smoothstep(.14, .0, abs(pR.x - .26) + abs(pR.z - .26)) * pRBox;
    float pCap = smoothstep(.09, .0, abs(at.y - .78)) * max(pLBox, pRBox);
    float pierEdge = max(max(pLCorn, pRCorn), pCap * .92);

    float rimCrease = smoothstep(.07, .0, abs(at.y - .24)) * smoothstep(.55, .0, dInner) * step(outerD, .05);
    float edgeProx = max(max(waterlineProx, rockProx * 1.15), max(pierEdge, max(rimCrease * .85, seam * .75)));

    float frost = frostCrystals(at, edgeProx);

    // Crisp icy white-blue crystalline rime with subtle micro-sparkle glints
    vec3 frostBase = mix(vec3(.62, .82, .96), vec3(.90, .96, 1.0), smoothstep(.25, .85, frost));
    vec3 frostLit = frostBase * (vec3(.36, .46, .60) * open + vec3(.98, 1.02, 1.08) * max(dot(n, light), 0.) * seen * .78);
    float glint = pow(hash(floor(at * 185.)), 20.) * (0.4 + 0.6 * seen);
    float fres = pow(1. - max(dot(n, -way), 0.), 3.2);
    frostLit += vec3(.82, .94, 1.04) * (glint * 1.5 + fres * .24);

    lit = mix(lit, frostLit, frost * .94);
  }
  return lit;
}

vec3 shadePond(vec3 at, vec3 way, vec3 light) {
  float inner = basinInner(at.xz); // negative inside pond
  float edgeDist = max(-inner, 0.);
  float rockDist = max(length(at.xz - vec2(-.58, .16)) - .32, 0.);
  float nearSolid = max(smoothstep(.26, 0., edgeDist), smoothstep(.22, 0., rockDist));

  // Submerged dark pond floor at y = -0.46 with smooth dark river pebbles
  vec3 refrDir = refract(way, vec3(0., 1., 0.), 1. / 1.33);
  float tFloor = -.46 / min(refrDir.y, -.05);
  vec2 floorXZ = at.xz + refrDir.xz * tFloor;
  float peb = voronoiCrack(floorXZ * 4.5).x;
  float pebTone = .72 + .35 * noise(floorXZ * 3.8);
  vec3 floorCol = mix(vec3(.03, .06, .08), vec3(.09, .13, .16), smoothstep(.04, .22, peb)) * pebTone;
  // Darken floor near walls for basin depth
  floorCol *= mix(.30, 1.0, smoothstep(0., .38, edgeDist));

  if (on < .5) {
    // WITHOUT: Clear unfrozen dark cold pond water with gentle ripples
    vec2 wUv = at.xz * 4.6;
    vec3 nW = normalize(vec3(
      (noise(wUv + vec2(.1, 0.)) - noise(wUv - vec2(.1, 0.))) * .12,
      1.0,
      (noise(wUv + vec2(0., .1)) - noise(wUv - vec2(0., .1))) * .12
    ));
    vec3 refl = alpineSky(reflect(way, nW));
    float fres = .05 + .90 * pow(1. - max(dot(nW, -way), 0.), 3.8);
    vec3 waterTint = mix(floorCol * vec3(.52, .74, .84), vec3(.02, .06, .10), .52);
    vec3 c = mix(waterTint, refl * .88, fres * .76);
    c += shine(nW, way, light, vec3(.1, .14, .18), 0., .05) * .85;
    return c;
  }

  // WITH: Thick translucent glacial pale-blue ice with deep internal white Voronoi cracks & trapped bubbles
  vec3 refrIce = refract(way, vec3(0., 1., 0.), 1. / 1.31);
  vec2 iceStep = refrIce.xz / max(-refrIce.y, .25);

  // Layer 1: Surface sharp Voronoi cracks + radial stress lines from the trapped boulder
  vec2 uv0 = at.xz * 2.25;
  vec2 warp0 = (vec2(fbm(uv0 * 1.4 + 1.2), fbm(uv0 * 1.4 + 6.8)) - .5) * .36;
  vec2 v0 = voronoiCrack(uv0 + warp0);
  float crack0 = smoothstep(.032, .003, v0.x);

  // Radial fracture cracks radiating outward from the half-submerged rock
  vec2 toRock = at.xz - vec2(-.58, .16);
  float rAng = atan(toRock.y, toRock.x);
  float rLen = length(toRock);
  float radial = smoothstep(.055, .007, abs(sin(rAng * 5.0 + fbm(at.xz * 3.5) * 1.8))) * smoothstep(1.30, .28, rLen);
  crack0 = clamp(crack0 + radial * .88, 0., 1.);

  // Layer 2: Mid-depth parallax-shifted internal white-cyan fracture planes
  vec2 uv1 = (at.xz + iceStep * .12) * 2.45 + vec2(3.7, -2.1);
  vec2 warp1 = (vec2(fbm(uv1 * 1.3 + 4.1), fbm(uv1 * 1.3 + 9.3)) - .5) * .32;
  float v1 = voronoiCrack(uv1 + warp1).x;
  float crack1 = smoothstep(.050, .007, v1);

  // Layer 3: Deep-ice parallax-shifted turquoise fracture shadows/glows
  vec2 uv2 = (at.xz + iceStep * .26) * 2.10 + vec2(-5.2, 4.4);
  vec2 warp2 = (vec2(fbm(uv2 * 1.2 + 8.0), fbm(uv2 * 1.2 + 2.5)) - .5) * .28;
  float v2 = voronoiCrack(uv2 + warp2).x;
  float crack2 = smoothstep(.072, .012, v2);

  // Parallax-shifted trapped air bubbles at two depths
  float bub1 = iceBubbles(at.xz + iceStep * .07, 13.0, 1.7);
  float bub2 = iceBubbles(at.xz + iceStep * .19, 9.0, 8.3);
  float bubbles = clamp(bub1 * .9 + bub2 * .6, 0., 1.);

  // Subtle icy surface normal perturbed along primary cracks and slight freeze ripples
  vec3 nIce = normalize(vec3(
    (noise(at.xz * 12. + vec2(.08, 0.)) - noise(at.xz * 12. - vec2(.08, 0.))) * .11 + (crack0 - crack1) * .16,
    1.0,
    (noise(at.xz * 12. + vec2(0., .08)) - noise(at.xz * 12. - vec2(0., .08))) * .11 + (crack0 - crack1) * .16
  ));

  // Rich translucent glacial ice body: deep cerulean-cyan center, pale frosted blue near stone rims
  float cloudiness = fbm(at.xz * 3.4 + 2.2) * .42 + nearSolid * .52;
  vec3 deepIce = mix(vec3(.09, .30, .48), vec3(.28, .58, .76), smoothstep(.1, .9, cloudiness));
  // Faint refracted dark pond floor visible beneath the translucent ice in the clearest center
  vec3 body = mix(floorCol * vec3(.38, .74, .95) + deepIce * .65, deepIce, clamp(.58 + cloudiness * .38, 0., 1.));

  // Layer internal cracks from deepest to surface with strong contrast
  body = mix(body, vec3(.24, .56, .76), crack2 * .62);
  body = mix(body, vec3(.66, .88, .98), crack1 * .78);
  body = mix(body, vec3(.96, .99, 1.04), crack0 * .96);

  // Trapped silvery-white air bubbles suspended in depth
  body = mix(body, vec3(.90, .97, 1.03), bubbles * .78);

  // Crisp narrow frosted rime shelf hugging the stone rim and trapped boulder
  float frostShelf = smoothstep(.24, .88, nearSolid * 1.05 + (fbm(at.xz * 10.0) - .46) * .58);
  body = mix(body, vec3(.78, .90, .97), frostShelf * .62);

  // Crisp glassy Fresnel sky reflection + cold specular highlight
  vec3 refl = alpineSky(reflect(way, nIce));
  float fres = .06 + .82 * pow(1. - max(dot(nIce, -way), 0.), 3.8);
  vec3 c = mix(body, refl * .88, fres * .36);
  c += shine(nIce, way, light, vec3(.65, .85, 1.0), 0., .10) * .78;

  // Shadow cast onto the ice by the back rim & piers
  float iceSeen = shadow(at + vec3(0., .02, 0.), light, .16);
  c *= mix(.60, 1.0, iceSeen);
  return c;
}

vec3 picture(vec2 p) {
  vec3 from = vec3(.14, 1.38, 2.86);
  vec3 way = ray(p, from, vec3(0., .10, -.25), 1.88);
  vec3 light = normalize(vec3(-.58, .72, .42));

  float tStone = march(from, way, 15.0);
  float tPlane = way.y < -.001 ? -from.y / way.y : -1.0;

  // Check if the ray hits the pond surface at y = 0 inside the basin before hitting stone
  bool hitPond = false;
  if (tPlane > 0.0 && (tStone < 0.0 || tPlane < tStone)) {
    vec3 pPond = from + way * tPlane;
    if (basinInner(pPond.xz) < .01) hitPond = true;
  }

  if (hitPond) {
    vec3 at = from + way * tPlane;
    return shadePond(at, way, light);
  }
  if (tStone > 0.0) {
    vec3 at = from + way * tStone;
    vec3 n = normalAt(at);
    vec3 col = shadeStone(at, n, way, light);
    return mix(col, alpineSky(way), smoothstep(6.5, 13.5, tStone));
  }
  return alpineSky(way);
}
`,
  },
});
