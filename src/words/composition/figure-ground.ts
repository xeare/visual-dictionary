import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Figure-ground',
  summary: 'Subject pops clear from background',
  meaning:
    'Figure-ground separation keeps the subject (the figure) clearly distinct from what sits behind it (the ground). By keeping the background calmer, darker, or less detailed, players spot characters and pickups instantly instead of losing them in matching clutter.',
  ask: 'Improve figure-ground separation: keep backgrounds 30 to 50 percent lower in contrast, saturation, and fine detail than characters so subjects pop instantly, never matching hero colors or busy patterns behind them.',
  right: [
    'Characters and pickups pop off the background at a glance',
    'Background behind the hero stays calm, muted, and lower contrast',
  ],
  wrong: [
    'Hero blends into matching wall colors and busy brick or leaf patterns',
    'Background and foreground compete with the same brightness and sharp detail',
  ],
  searches:
    'separation camouflage blends busy background clutter readability pop foreground lost hard to see noisy wall character visibility',
  confusedWith: ['value-contrast', 'readable-silhouette', 'tangents'],
  order: 25,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float seg(vec2 p, vec2 a, vec2 b, float r1, float r2) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.);
  return length(pa - ba * h) - mix(r1, r2, h);
}

float leafCluster(vec2 p, vec2 c, float s, float seed) {
  float d = 1e3;
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float a = fi * .92 + seed;
    vec2 o = vec2(cos(a), sin(a)) * s * (.36 + .28 * fract(sin(fi * 19.3 + seed) * 437.5));
    vec2 q = (p - c - o) * turn(a * .85);
    // Pointed diamond/almond leaf shape
    float leaf = max(length(q - vec2(0., s * .14)) - s * .24, length(q + vec2(0., s * .14)) - s * .24);
    d = min(d, leaf);
  }
  return d;
}

vec3 paintBackground(vec2 p, float calm) {
  // Ruin wall brick grid
  vec2 bUv = p * vec2(5.2, 10.6);
  float row = floor(bUv.y);
  bUv.x += mod(row, 2.) * .5;
  vec2 bId = floor(bUv);
  vec2 bF = fract(bUv) - .5;
  float h1 = hash(bId + vec2(3.1, 7.4));
  float h2 = hash(bId + vec2(17.3, 2.9));
  float brickD = box(bF, vec2(.455, .42), .03);
  float mortar = smoothstep(.005, .022, brickD);

  // Decorative geometric mosaic frieze across the middle behind the hero
  float band = smoothstep(.295, .285, abs(p.y - .12));
  float bandBorder = smoothstep(.018, .008, abs(abs(p.y - .12) - .285));
  vec2 dUv = fract((p - vec2(0., .12)) * 5.2) - .5;
  float diam = abs(dUv.x) + abs(dUv.y);
  float diamTile = smoothstep(.42, .40, diam);
  float diamInner = smoothstep(.22, .20, diam);

  // Crisp arched stone alcove behind hero
  vec2 aP = p - vec2(-.04, -.06);
  float archD = min(box(aP - vec2(0., -.28), vec2(.58, .50), .0), length(aP - vec2(0., .22)) - .58);
  float archRim = smoothstep(.048, .042, abs(archD)) * step(-.62, p.y);
  float archJoint = smoothstep(.012, .004, abs(fract(atan(aP.y - .22, aP.x) * 3.8 + aP.y * 2.5) - .5)) * archRim;
  float insideArch = smoothstep(.006, -.006, archD);

  // Busy, matching terracotta / cream-gold / umber wall ("without")
  vec3 busyBrick = mix(vec3(.70, .18, .06), vec3(.88, .68, .30), step(.55, h1));
  busyBrick = mix(busyBrick, vec3(.28, .13, .09), step(.80, h2));
  busyBrick *= .84 + .32 * noise(p * 16. + h1 * 10.);
  vec3 busyWall = mix(busyBrick, vec3(.06, .035, .035), mortar * .92);
  // High-contrast frieze & crisp arch stones matching hero colors
  vec3 busyFrieze = mix(vec3(.12, .06, .05), vec3(.90, .70, .32), diamTile);
  busyFrieze = mix(busyFrieze, vec3(.78, .18, .06), diamInner);
  busyWall = mix(busyWall, busyFrieze, band * .90);
  busyWall = mix(busyWall, vec3(.06, .035, .035), bandBorder * .85);
  vec3 busyArch = mix(vec3(.84, .65, .32), vec3(.68, .17, .06), step(.5, fract(atan(aP.y - .22, aP.x) * 3.8 + aP.y * 2.5)));
  busyArch = mix(busyArch, vec3(.06, .035, .035), archJoint * .9);
  busyWall = mix(busyWall, busyArch, archRim * .92);
  busyWall *= mix(1.0, .90, insideArch * .45);

  // Calm, cool, muted slate-blue wall ("with")
  vec3 calmBase = mix(vec3(.07, .105, .165), vec3(.125, .18, .255), smoothstep(-.62, .95, p.y));
  calmBase *= .95 + .10 * h1;
  vec3 calmWall = mix(calmBase, vec3(.05, .08, .125), mortar * .24);
  vec3 calmFrieze = mix(calmBase * .94, calmBase * 1.06, diamTile * .35);
  calmWall = mix(calmWall, calmFrieze, band * .25);
  calmWall = mix(calmWall, vec3(.145, .205, .285), archRim * .32);
  // Calm darker recess inside the arch with gentle atmospheric haze so the hero pops effortlessly
  vec3 archRecess = mix(vec3(.045, .075, .125), vec3(.095, .145, .215), smoothstep(.85, .0, length(p - vec2(-.04, .06))));
  calmWall = mix(calmWall, archRecess, insideArch * .78);

  vec3 wall = mix(busyWall, calmWall, calm);

  // Crisp stylized hanging ivy vines & leaves
  float v1 = leafCluster(p, vec2(-.82, .64), .34, 1.1);
  v1 = min(v1, leafCluster(p, vec2(-.48, .50), .26, 2.7));
  v1 = min(v1, leafCluster(p, vec2(-.18, .66), .24, 4.2));
  v1 = min(v1, leafCluster(p, vec2(.58, .56), .32, 5.4));
  v1 = min(v1, leafCluster(p, vec2(.28, .44), .24, 6.8));
  v1 = min(v1, leafCluster(p, vec2(.88, .18), .28, 8.1));
  v1 = min(v1, leafCluster(p, vec2(-.92, .12), .26, 9.3));
  float leafFill = smoothstep(.005, -.005, v1);
  float leafOutline = smoothstep(.014, .004, v1);
  float leafShade = smoothstep(-.08, .08, sin(p.x * 19. + p.y * 14.));
  vec3 busyLeaf = mix(vec3(.74, .20, .06), vec3(.90, .70, .30), leafShade);
  vec3 calmLeaf = mix(vec3(.045, .08, .125), vec3(.07, .115, .17), leafShade * .6);
  wall = mix(wall, mix(vec3(.06, .035, .035), vec3(.035, .06, .095), calm), leafOutline * mix(.95, .35, calm));
  wall = mix(wall, mix(busyLeaf, calmLeaf, calm), leafFill * mix(1.0, .82, calm));

  // Stone floor below y = -0.62
  if (p.y < -.62) {
    vec2 fUv = vec2(p.x * 4.5, (p.y + .62) * 9.5);
    float fRow = floor(fUv.y);
    fUv.x += mod(fRow, 2.) * .45;
    vec2 fId = floor(fUv);
    float fh = hash(fId + 11.7);
    float fMortar = smoothstep(.006, .024, box(fract(fUv) - .5, vec2(.455, .42), .02));
    vec3 busyFloor = mix(vec3(.66, .20, .07), vec3(.86, .64, .28), step(.5, fh));
    busyFloor = mix(busyFloor, vec3(.06, .035, .035), fMortar * .9);
    vec3 calmFloor = mix(vec3(.048, .072, .112), vec3(.072, .102, .148), fh * .55);
    calmFloor = mix(calmFloor, vec3(.03, .048, .078), fMortar * .30);
    wall = mix(busyFloor, calmFloor, calm);
    wall *= mix(.58, 1., smoothstep(-.62, -.655, p.y));
  }

  // Soft contact shadow under the hero's boots
  float sh = smoothstep(.34, .0, length((p - vec2(-.02, -.635)) * vec2(1., 4.6)));
  wall *= 1. - sh * mix(.18, .50, calm);

  return wall;
}

vec3 picture(vec2 p) {
  vec3 col = paintBackground(p, on);

  // ---- Hero Knight (100% identical in "without" and "with") ----
  vec2 q = p - vec2(-.04, -.04);

  // Flowing cloak behind body, trimmed cleanly above the floor
  float cloak = seg(q, vec2(-.04, .22), vec2(-.30, -.44), .11, .20);
  cloak = min(cloak, seg(q, vec2(-.14, -.08), vec2(-.40, -.42), .09, .13));
  cloak = max(cloak, -.52 - q.y + .06 * sin(q.x * 10.));

  // Legs & boots
  float legL = seg(q, vec2(-.07, -.16), vec2(-.16, -.40), .068, .052);
  legL = min(legL, seg(q, vec2(-.16, -.40), vec2(-.19, -.56), .055, .048));
  legL = min(legL, box(q - vec2(-.22, -.565), vec2(.072, .030), .014));
  float legR = seg(q, vec2(.07, -.16), vec2(.16, -.38), .068, .052);
  legR = min(legR, seg(q, vec2(.16, -.38), vec2(.18, -.56), .055, .048));
  legR = min(legR, box(q - vec2(.22, -.565), vec2(.072, .030), .014));
  float legs = min(legL, legR);

  // Torso tunic & armor chest
  float torso = seg(q, vec2(0., .24), vec2(0., -.14), .135, .115);
  float skirt = seg(q, vec2(0., -.10), vec2(0., -.24), .125, .155);

  // Arms
  float armL = seg(q, vec2(-.12, .20), vec2(-.25, .06), .052, .046);
  float armR = seg(q, vec2(.12, .20), vec2(.24, .08), .052, .046);
  armR = min(armR, seg(q, vec2(.24, .08), vec2(.32, .16), .046, .042));

  // Pauldrons (shoulders)
  float pauldronL = length(q - vec2(-.15, .22)) - .078;
  float pauldronR = length(q - vec2(.15, .22)) - .078;
  float pauldrons = min(pauldronL, pauldronR);

  // Helmet & flowing crest plume
  float head = length(q - vec2(0., .40)) - .125;
  float plume = seg(q, vec2(-.02, .52), vec2(-.24, .56), .052, .036);
  plume = min(plume, seg(q, vec2(-.24, .56), vec2(-.40, .44), .036, .012));

  // Sword held up-right
  float blade = seg(q, vec2(.34, .18), vec2(.66, .58), .030, .008);
  float hilt = seg(q, vec2(.28, .11), vec2(.34, .18), .018, .018);
  float guard = seg(q, vec2(.27, .23), vec2(.41, .12), .017, .017);
  float sword = min(blade, min(hilt, guard));

  // Round shield on left arm
  float shield = length(q - vec2(-.27, -.01)) - .155;

  // Composite silhouette for crisp dark outline
  float heroD = min(cloak, min(legs, min(torso, min(skirt, min(armL, min(armR, min(pauldrons, min(head, min(plume, min(sword, shield))))))))));

  // Crisp dark outline around the hero
  col = mix(col, vec3(.06, .035, .035), smoothstep(.011, .004, heroD));

  // 1. Cloak (deep to bright terracotta)
  float fold = .5 + .5 * sin(q.x * 26. + q.y * 8.);
  vec3 cloakCol = mix(vec3(.52, .10, .04), vec3(.80, .21, .07), .45 + .45 * fold * smoothstep(-.45, .2, q.y));
  col = mix(col, cloakCol, smoothstep(.005, -.005, cloak));

  // 2. Legs & boots
  vec3 legCol = mix(vec3(.18, .10, .08), vec3(.34, .20, .14), smoothstep(-.05, .08, q.x));
  float kneeL = length(q - vec2(-.16, -.38)) - .042;
  float kneeR = length(q - vec2(.16, -.36)) - .042;
  legCol = mix(legCol, vec3(.90, .70, .34), smoothstep(.005, -.005, min(kneeL, kneeR)));
  col = mix(col, legCol, smoothstep(.005, -.005, legs));

  // 3. Torso, tunic, belt & chest emblem
  vec3 tunicCol = mix(vec3(.66, .15, .05), vec3(.86, .26, .08), smoothstep(-.12, .12, q.x + q.y * .4));
  // Gold breastplate trim
  float chest = box(q - vec2(0., .12), vec2(.095, .085), .025);
  tunicCol = mix(tunicCol, vec3(.92, .74, .36), smoothstep(.005, -.005, chest));
  float emblem = abs(q.x) + abs(q.y - .12) - .045;
  tunicCol = mix(tunicCol, vec3(.78, .18, .06), smoothstep(.005, -.005, emblem));
  // Belt & buckle
  float belt = box(q - vec2(0., -.08), vec2(.13, .026), .006);
  tunicCol = mix(tunicCol, vec3(.14, .08, .06), smoothstep(.005, -.005, belt));
  float buckle = box(q - vec2(0., -.08), vec2(.032, .028), .005);
  tunicCol = mix(tunicCol, vec3(.96, .78, .38), smoothstep(.005, -.005, buckle));
  col = mix(col, tunicCol, smoothstep(.005, -.005, min(torso, skirt)));

  // 4. Arms & pauldrons
  vec3 armCol = vec3(.24, .14, .11);
  col = mix(col, armCol, smoothstep(.005, -.005, min(armL, armR)));
  vec3 paulCol = mix(vec3(.78, .58, .26), vec3(.98, .84, .48), smoothstep(-.05, .08, q.y - .20));
  col = mix(col, paulCol, smoothstep(.005, -.005, pauldrons));

  // 5. Sword
  vec3 bladeCol = mix(vec3(.72, .72, .74), vec3(.98, .95, .86), smoothstep(-.02, .02, dot(q - vec2(.34, .18), normalize(vec2(-.58, .44)))));
  col = mix(col, bladeCol, smoothstep(.004, -.004, blade));
  col = mix(col, vec3(.16, .09, .06), smoothstep(.004, -.004, hilt));
  col = mix(col, vec3(.94, .74, .34), smoothstep(.004, -.004, guard));

  // 6. Plume & Helmet
  vec3 plumeCol = mix(vec3(.74, .18, .05), vec3(.96, .36, .10), smoothstep(.42, .58, q.y));
  col = mix(col, plumeCol, smoothstep(.005, -.005, plume));
  vec3 helmCol = mix(vec3(.72, .56, .30), vec3(.98, .86, .54), smoothstep(-.08, .08, q.x * .6 + (q.y - .40) * .9));
  float visor = box(q - vec2(.03, .39), vec2(.072, .020), .008);
  helmCol = mix(helmCol, vec3(.05, .03, .03), smoothstep(.004, -.004, visor));
  // Bright eye glint inside visor
  float eye = length(q - vec2(.045, .392)) - .011;
  helmCol = mix(helmCol, vec3(1.0, .92, .65), smoothstep(.004, -.004, eye));
  col = mix(col, helmCol, smoothstep(.005, -.005, head));

  // 7. Round Shield (foreground)
  vec2 sP = q - vec2(-.27, -.01);
  float sR = length(sP);
  vec3 shCol = mix(vec3(.74, .16, .05), vec3(.88, .24, .08), smoothstep(-.1, .1, sP.y + sP.x * .4));
  shCol = mix(shCol, vec3(.94, .76, .38), smoothstep(.112, .120, sR));
  shCol = mix(shCol, vec3(.98, .84, .46), smoothstep(.045, .038, sR));
  col = mix(col, shCol, smoothstep(.005, -.005, shield));

  return col;
}
`,
  },
});
