import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Symmetry',
  summary: 'Left and right mirror the center',
  meaning:
    'The left and right halves of the frame match each other across a central vertical line. Centering the camera and pairing columns, lights, and doorways creates calm order, formal grandeur, or eerie stillness.',
  ask: 'Compose with central symmetry: place the camera dead-center on a one-point axis and mirror columns, lights, and doorways across left and right halves, rather than skewing off-axis or unevenly clustering props.',
  right: [
    'Left and right halves mirror each other across the center',
    'Main doorway and corridor axis sit dead-center',
  ],
  wrong: [
    'Camera shifted off-axis so one wall dominates',
    'Mismatched columns or lamps breaking the balance',
  ],
  searches:
    'wes anderson mirror balanced centered formal axis hallway grand order kubrick shining one-point corridor throne hall composition symmetrical',
  confusedWith: [
    'frame-within-a-frame',
    'set-dressing',
    'golden-spiral',
    'art-deco',
    'asymmetrical-balance',
    'knolling',
    'one-point-perspective',
    'radial-composition',
    'triangular-composition',
  ],
  order: 18,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float arch2D(vec2 q, float w, float spring) {
  return q.y > spring ? length(vec2(q.x, q.y - spring)) - w : abs(q.x) - w;
}

float columnSDF(vec3 p, vec2 pos, float r) {
  vec3 q = p - vec3(pos.x, 0., pos.y);
  // Fluted classical shaft
  float ang = atan(q.z, q.x);
  float shaft = cylinder(q - vec3(0., 1.32, 0.), r - .009 * cos(ang * 12.), 1.18);
  // Square plinth base and molded ring
  float base = box(q - vec3(0., .12, 0.), vec3(r * 1.38, .12, r * 1.38), .015);
  float baseRing = cylinder(q - vec3(0., .26, 0.), r * 1.18, .035);
  // Flared capital and abacus slab
  float capRing = cylinder(q - vec3(0., 2.48, 0.), r * 1.22, .04);
  float capTop = box(q - vec3(0., 2.58, 0.), vec3(r * 1.44, .065, r * 1.44), .012);
  return min(min(shaft, min(base, baseRing)), min(capRing, capTop));
}

float sconceSDF(vec3 p, vec3 pos) {
  vec3 q = p - pos;
  float globe = length(q) - .105;
  float cap = cylinder(q - vec3(0., .11, 0.), .055, .025);
  float stem = cylinder(q - vec3(0., -.11, 0.), .028, .055);
  return min(globe, min(cap, stem));
}

float chandelierSDF(vec3 p, vec3 pos) {
  vec3 q = p - pos;
  float rod = cylinder(q - vec3(0., .45, 0.), .018, .45);
  float globe = length(q) - .15;
  float ringTrim = ring(q, .19, .016);
  return min(rod, min(globe, ringTrim));
}

// Returns vec2(distance, materialId)
// Materials:
// 1 = floor & marble stairs, 2 = pastel rose walls & vault, 3 = ivory trim / columns / ribs,
// 4 = glowing lantern glass, 5 = brass / gold monument, 6 = sanctuary alcove interior
vec2 mapScene(vec3 p) {
  float sym = step(.5, on);
  float doorX = mix(.54, 0., sym);

  // 1. Floor + grand 3-step staircase to back platform
  float dFloor = p.y;
  float step1 = box(p - vec3(0., .075, 4.15), vec3(2.55, .075, 1.35), .012);
  float step2 = box(p - vec3(0., .225, 4.35), vec3(2.55, .075, 1.15), .012);
  float step3 = box(p - vec3(0., .375, 4.65), vec3(2.55, .075, .95), .012);
  dFloor = min(dFloor, min(step1, min(step2, step3)));
  vec2 res = vec2(dFloor, 1.);

  // 2. Side walls with recessed arched wall bays + barrel-vaulted ceiling
  float dWalls = 2.48 - abs(p.x);
  // Subtle wainscot ledge along side walls
  float wainscot = max(2.40 - abs(p.x), p.y - .72);
  dWalls = min(dWalls, wainscot);

  // Barrel vault ceiling (meets walls cleanly at x = +/-2.48, y = 2.55; peak y = 3.35)
  float vaultR = length(vec2(p.x, p.y + .80));
  float dVault = 4.15 - vaultR;

  // Back wall with carved grand arched doorway opening into warm sanctuary
  float dDoorOpen = max(arch2D(vec2(p.x - doorX, p.y), .78, 1.98), .45 - p.y);
  float dBack = max(5.15 - p.z, -dDoorOpen);
  float dSanct = 6.45 - p.z;
  float dRoom = min(min(dWalls, dVault), dBack);
  if (dRoom < res.x) res = vec2(dRoom, 2.);
  if (dSanct < res.x) res = vec2(dSanct, 6.);

  // 3. Ivory architectural trim: cornice molding, doorway arch frame, ceiling ribs, columns
  float dTrim = 1e5;

  // Cornice molding where walls meet vault
  float cornice = box(vec3(abs(p.x) - 2.44, p.y - 2.56, p.z), vec3(.12, .085, 6.2), .01);
  dTrim = min(dTrim, cornice);

  // Carved ivory arch frame around back doorway
  float frameOuter = max(arch2D(vec2(p.x - doorX, p.y), .95, 1.98), .45 - p.y);
  float frameInner = arch2D(vec2(p.x - doorX, p.y), .76, 1.98);
  float doorFrame = max(max(frameOuter, -frameInner), abs(p.z - 5.10) - .11);
  dTrim = min(dTrim, doorFrame);

  // Flanking framed wall panels / tall arched windows on back wall
  if (sym > .5) {
    float sidePanel = max(arch2D(vec2(abs(p.x) - 1.66, p.y), .36, 1.92), .88 - p.y);
    float sidePanelIn = max(arch2D(vec2(abs(p.x) - 1.66, p.y), .28, 1.92), .96 - p.y);
    dTrim = min(dTrim, max(max(sidePanel, -sidePanelIn), abs(p.z - 5.12) - .06));
  } else {
    // Unbalanced single large arched frame on left, small rectangular frame low on right
    float leftPanel = max(arch2D(vec2(p.x + 1.38, p.y), .42, 1.98), .85 - p.y);
    float leftPanelIn = max(arch2D(vec2(p.x + 1.38, p.y), .34, 1.98), .93 - p.y);
    dTrim = min(dTrim, max(max(leftPanel, -leftPanelIn), abs(p.z - 5.12) - .06));
    float rightSmall = box(p - vec3(1.88, 1.48, 5.12), vec3(.28, .38, .05), .01);
    float rightSmallIn = box(p - vec3(1.88, 1.48, 5.12), vec3(.21, .31, .08), .01);
    dTrim = min(dTrim, max(rightSmall, -rightSmallIn));
  }

  // Transverse ceiling ribs
  float ribZ0 = sym > .5 ? -2.4 : -2.8;
  float ribZ1 = sym > .5 ? 0.0 : -0.4;
  float ribZ2 = sym > .5 ? 2.4 : 2.1;
  float ribDistZ = min(abs(p.z - ribZ0), min(abs(p.z - ribZ1), abs(p.z - ribZ2)));
  float dRibs = max(max(4.02 - vaultR, ribDistZ - .11), 2.52 - p.y);
  dTrim = min(dTrim, dRibs);

  // Classical columns: mirrored pairs when symmetric, uneven & mismatched when not
  if (sym > .5) {
    float cx = abs(p.x);
    dTrim = min(dTrim, columnSDF(vec3(cx, p.y, p.z), vec2(1.76, -2.4), .19));
    dTrim = min(dTrim, columnSDF(vec3(cx, p.y, p.z), vec2(1.76, 0.0), .19));
    dTrim = min(dTrim, columnSDF(vec3(cx, p.y, p.z), vec2(1.76, 2.4), .19));
  } else {
    // Left side: 2 uneven columns (one thick close, one thinner mid-far)
    dTrim = min(dTrim, columnSDF(p, vec2(-1.62, -2.9), .23));
    dTrim = min(dTrim, columnSDF(p, vec2(-1.82, 0.85), .17));
    // Right side: 3 offset columns at different depths and spacing
    dTrim = min(dTrim, columnSDF(p, vec2(1.94, -1.65), .18));
    dTrim = min(dTrim, columnSDF(p, vec2(1.66, 0.35), .21));
    dTrim = min(dTrim, columnSDF(p, vec2(1.92, 2.55), .17));
  }

  // Pedestal inside the back doorway
  vec3 pedP = p - vec3(doorX, .45, 5.75);
  float ped = min(
    box(pedP - vec3(0., .38, 0.), vec3(.24, .38, .24), .015),
    box(pedP - vec3(0., .78, 0.), vec3(.30, .05, .30), .01)
  );
  dTrim = min(dTrim, ped);

  if (dTrim < res.x) res = vec2(dTrim, 3.);

  // 4. Golden classical urn/statue atop pedestal inside doorway
  vec3 urnP = pedP - vec3(0., .83, 0.);
  float urnFoot = cylinder(urnP - vec3(0., .08, 0.), .12, .08);
  float urnBody = length((urnP - vec3(0., .34, 0.)) * vec3(1.15, .82, 1.15)) - .21;
  float urnNeck = cylinder(urnP - vec3(0., .58, 0.), .085, .10);
  float urnRim = ring(urnP - vec3(0., .68, 0.), .115, .024);
  float dUrn = min(min(urnFoot, urnBody), min(urnNeck, urnRim));
  if (dUrn < res.x) res = vec2(dUrn, 5.);

  // 5. Glowing warm wall sconces & hanging brass globe chandeliers
  float dGlow = 1e5;
  if (sym > .5) {
    vec3 mp = vec3(abs(p.x), p.y, p.z);
    dGlow = min(dGlow, sconceSDF(mp, vec3(2.26, 1.78, -1.2)));
    dGlow = min(dGlow, sconceSDF(mp, vec3(2.26, 1.78, 1.2)));
    dGlow = min(dGlow, sconceSDF(mp, vec3(1.16, 1.84, 5.02)));
    // Centered chandeliers along the exact symmetry axis
    dGlow = min(dGlow, chandelierSDF(p, vec3(0., 2.66, -1.2)));
    dGlow = min(dGlow, chandelierSDF(p, vec3(0., 2.66, 1.2)));
    dGlow = min(dGlow, chandelierSDF(p, vec3(0., 2.66, 3.5)));
  } else {
    // Unevenly placed sconces and off-center chandeliers
    dGlow = min(dGlow, sconceSDF(p, vec3(-2.26, 1.54, -1.8)));
    dGlow = min(dGlow, sconceSDF(p, vec3(-2.26, 1.96, 2.0)));
    dGlow = min(dGlow, sconceSDF(p, vec3(2.26, 1.82, -0.5)));
    dGlow = min(dGlow, sconceSDF(p, vec3(2.26, 1.66, 1.6)));
    dGlow = min(dGlow, sconceSDF(p, vec3(-0.42, 1.86, 5.02)));
    dGlow = min(dGlow, chandelierSDF(p, vec3(.34, 2.60, -1.6)));
    dGlow = min(dGlow, chandelierSDF(p, vec3(-.28, 2.74, 1.7)));
  }
  if (dGlow < res.x) res = vec2(dGlow, 4.);

  return res;
}

float map(vec3 p) {
  return mapScene(p).x;
}

vec3 calcNormal(vec3 p) {
  vec3 n = vec3(0.);
  for (int i = zero; i < 4; i++) {
    vec3 e = .5773 * (2. * vec3((((i + 3) >> 1) & 1), ((i >> 1) & 1), (i & 1)) - 1.);
    n += e * mapScene(p + .0018 * e).x;
  }
  return normalize(n);
}

float fastAO(vec3 p, vec3 n) {
  float ao = 0.;
  for (int i = zero; i < 4; i++) {
    float h = .05 + .14 * float(i);
    ao += (h - mapScene(p + n * h).x) * pow(.7, float(i));
  }
  return clamp(1. - 1.35 * ao, .18, 1.);
}

vec3 picture(vec2 p) {
  float sym = step(.5, on);
  float doorX = mix(.54, 0., sym);

  // Camera: dead-center one-point axis when symmetric; skewed off-axis when not
  vec3 ro = sym > .5 ? vec3(0., 1.48, -5.35) : vec3(-.88, 1.58, -5.25);
  vec3 ta = sym > .5 ? vec3(0., 1.44, 4.5) : vec3(.58, 1.36, 4.5);
  vec3 rd = ray(p, ro, ta, 1.42);

  // Fast raymarch (max 80 steps)
  float t = 0.;
  float mat = -1.;
  for (int i = zero; i < 80; i++) {
    vec2 h = mapScene(ro + rd * t);
    if (h.x < .0025 * (1. + t * .25)) {
      mat = h.y;
      break;
    }
    t += h.x * .94;
    if (t > 14.) break;
  }

  vec3 col = vec3(.18, .10, .12);
  if (mat > 0.) {
    vec3 pos = ro + rd * t;
    vec3 n = calcNormal(pos);
    float ao = fastAO(pos, n);

    // Base surface material colors (Wes Anderson pastel rose, warm ivory, crimson carpet, brass)
    vec3 albedo = vec3(.75, .44, .48);
    float rough = .62;
    float metal = 0.;

    if (mat < 1.5) {
      // Checkered rose-and-ivory marble floor + crimson red carpet runner with gold trim
      float tileX = sym > .5 ? abs(pos.x) * 1.45 + .5 : (pos.x - .37) * 1.45;
      float chk = mod(floor(tileX) + floor(pos.z * 1.45), 2.);
      vec3 marbleA = vec3(.86, .80, .72);
      vec3 marbleB = vec3(.54, .37, .41);
      float vein = .93 + .11 * fbm(pos.xz * 2.4);
      albedo = mix(marbleA, marbleB, chk) * vein;
      rough = .28;

      // Crimson red carpet runner leading up the stairs into the doorway
      float cx = abs(pos.x - doorX);
      if (cx < .64 && pos.z > -4.8 && pos.z < 5.65) {
        float weave = .92 + .12 * noise(pos.xz * 28.);
        vec3 crimson = vec3(.46, .038, .068) * weave;
        vec3 goldBand = vec3(.86, .62, .16);
        float outerGold = smoothstep(.018, .004, abs(cx - .565));
        float innerGold = smoothstep(.012, .003, abs(cx - .495));
        albedo = mix(crimson, goldBand, max(outerGold, innerGold * .85));
        rough = .82;
      }
    } else if (mat < 2.5) {
      // Pastel-rose plaster walls and vaulted ceiling with subtle recessed arch paneling
      float plaster = .94 + .09 * fbm(pos.zy * 2.1 + pos.xy * 1.3);
      albedo = vec3(.74, .41, .45) * plaster;
      // Cream-blush wainscoting below y = 0.72
      if (pos.y < .74 && abs(pos.x) > 2.2) {
        albedo = vec3(.84, .74, .68) * plaster;
      }
      // Lighter warm-blush ceiling vault
      if (pos.y > 2.56) {
        albedo = vec3(.82, .58, .58) * plaster;
      }
      // Subtle painted arched wall panels along side walls
      if (abs(pos.x) > 2.38 && pos.y > .82 && pos.y < 2.35) {
        float bayZ = sym > .5 ? mod(pos.z + 1.2, 2.4) - 1.2 : mod(pos.z + (pos.x < 0. ? .7 : 1.7), 2.5) - 1.25;
        float archLine = abs(arch2D(vec2(bayZ, pos.y), .56, 1.85));
        float trimMask = smoothstep(.045, .012, archLine);
        albedo = mix(albedo, vec3(.90, .82, .72), trimMask * .75);
      }
      // Subtle recessed warm-teal wall panels inside the flanking back-wall frames
      if (pos.z > 5.05 && abs(pos.x - doorX) > .98) {
        bool inPanel = sym > .5
          ? (arch2D(vec2(abs(pos.x) - 1.66, pos.y), .28, 1.92) < 0. && pos.y > .96)
          : ((arch2D(vec2(pos.x + 1.38, pos.y), .34, 1.98) < 0. && pos.y > .93) ||
             (abs(pos.x - 1.88) < .21 && abs(pos.y - 1.48) < .31));
        if (inPanel) albedo = vec3(.22, .42, .44) * plaster;
      }
      rough = .70;
    } else if (mat < 3.5) {
      // Warm cream / ivory classical columns, ribs, cornice, doorway frame & pedestal
      float stone = .95 + .08 * fbm(pos * 3.5);
      albedo = vec3(.91, .84, .73) * stone;
      rough = .46;
    } else if (mat < 4.5) {
      // Warm glowing lantern sconces & chandeliers
      float core = .65 + .35 * max(dot(n, -rd), 0.);
      return vec3(1.45, 1.04, .48) * core;
    } else if (mat < 5.5) {
      // Polished golden brass monument urn
      albedo = vec3(.92, .68, .24);
      metal = .82;
      rough = .22;
    } else {
      // Warm velvet-teal and gold sanctuary interior behind the grand doorway
      float glowGrad = smoothstep(.4, 2.9, pos.y);
      albedo = mix(vec3(.14, .28, .32), vec3(.48, .58, .52), glowGrad);
      rough = .55;
    }

    // Lighting: balanced warm hall glow + chandelier/sconce point lights + warm sanctuary light
    vec3 lDir1 = normalize(vec3(0., .85, -.35));
    vec3 lit = albedo * (.28 + .16 * max(n.y, 0.)) * ao;

    // Overhead skylight/chandelier lights
    vec3 p1 = sym > .5 ? vec3(0., 2.55, -1.2) : vec3(.34, 2.50, -1.6);
    vec3 p2 = sym > .5 ? vec3(0., 2.55, 1.2) : vec3(-.28, 2.64, 1.7);
    vec3 p3 = vec3(doorX, 2.45, 5.55);

    vec3 d1 = p1 - pos;
    float att1 = 1. / (1. + .16 * dot(d1, d1));
    lit += shine(n, rd, normalize(d1), albedo, metal, rough) * vec3(1.15, .94, .72) * att1 * .95;

    vec3 d2 = p2 - pos;
    float att2 = 1. / (1. + .16 * dot(d2, d2));
    lit += shine(n, rd, normalize(d2), albedo, metal, rough) * vec3(1.15, .94, .72) * att2 * .95;

    // Warm golden sanctuary light spilling out of the doorway
    vec3 d3 = p3 - pos;
    float att3 = 1. / (1. + .14 * dot(d3, d3));
    lit += shine(n, rd, normalize(d3), albedo, metal, rough) * vec3(1.35, .98, .54) * att3 * 1.15;

    // Soft paired wall-sconce fill glow
    vec3 lSconce = sym > .5 ? vec3(2.1, 1.78, 0.) : vec3(-2.1, 1.54, -1.6);
    vec3 rSconce = sym > .5 ? vec3(-2.1, 1.78, 0.) : vec3(2.1, 1.82, -.4);
    vec3 dl = lSconce - pos;
    vec3 dr = rSconce - pos;
    lit += albedo * vec3(.95, .66, .34) * (1. / (1. + .45 * dot(dl, dl))) * .24 * ao;
    lit += albedo * vec3(.95, .66, .34) * (1. / (1. + .45 * dot(dr, dr))) * .24 * ao;

    // Gentle upward key light for clean architectural readability
    lit += shine(n, rd, lDir1, albedo, metal, rough) * vec3(.32, .28, .25) * ao;

    // Subtle warm atmospheric depth down the long hall
    vec3 haze = vec3(.58, .36, .38);
    col = mix(lit, haze, smoothstep(4.5, 16., t) * .28);
  }

  return col;
}
`,
  },
});
