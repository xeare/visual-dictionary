import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Woodcut',
  summary: 'Bold carved ink on warm paper',
  meaning:
    'Stark two-tone printmaking carved from a wooden block. Thick irregular black ink shapes and solid shadows are cut open with coarse, tapered white gouge marks on warm aged paper, like medieval book illustrations.',
  ask: 'Use a woodcut style: strictly 2 tones of charcoal-black ink on warm parchment, heavy jagged outlines, solid ink shadows, and coarse tapered white chisel cuts, with no gray washes, fine hatching, or pixel dithering.',
  right: [
    'Heavy irregular black ink outlines and solid shadow blocks',
    'Coarse, tapered white chisel gouges cutting across forms',
    'Strictly two print tones with faint woodgrain on warm parchment',
  ],
  wrong: [
    'Thin, even pen strokes across shadows (that is hatching)',
    'Crisp square pixel dot patterns (that is 1-bit)',
    'Empty thin outlines with no solid ink shadows (that is line art)',
  ],
  searches:
    'linocut woodblock relief print printmaking pentiment medieval folklore carved chisel gouge ink stamp storybook tarot blockprint stark monochrome parchment',
  confusedWith: ['hatching', '1-bit', 'line-art', 'ukiyo-e', 'greek-vase-painting'],
  order: 87,
  picture: {
    kind: 'scene',
    still: 0.5,
    camera: { from: [1.18, 1.24, 5.85], at: [0.16, 1.04, -0.05], height: 2.18, width: 2.66 },
    setting: {
      ambient: 0.48,
      sun: 4.1,
      sunFrom: [5.9, 3.9, 2.3],
    },
    look: {
      effect: {
        depth: true,
        glsl: /* glsl */ `
float fbm(vec2 p) {
  return noise(p) * .56 + noise(p * 2.15 + 11.3) * .28 + noise(p * 4.6 + 27.9) * .16;
}

vec3 chroma(vec3 c) {
  return c / (c.r + c.g + c.b + .08);
}

float logDepth(vec2 uv) {
  return log(clamp(distanceAt(uv), 1., 30.));
}

// Measures outer silhouette jump, internal depth crease, and material boundary for heavy carved ink outlines.
vec3 carvedEdges(vec2 uv, float radius) {
  float d0 = logDepth(uv);
  vec3 c0 = screen(scene(uv));
  vec3 ch0 = chroma(c0);
  float s0 = solid(uv);

  float sil = 0.;
  float crease = 0.;
  float mat = 0.;

  for (int i = 0; i < 8; i++) {
    float a = float(i) * .785398;
    vec2 dir = vec2(cos(a) / aspect, sin(a)) * radius;
    vec2 u1 = clamp(uv + dir, vec2(.001), vec2(.999));
    vec2 u2 = clamp(uv - dir, vec2(.001), vec2(.999));

    float d1 = logDepth(u1);
    float d2 = logDepth(u2);
    float skyJump = abs(solid(u1) - s0) + abs(solid(u2) - s0);
    sil = max(sil, max(max(abs(d1 - d0), abs(d2 - d0)), skyJump * .42));
    crease = max(crease, abs(d1 + d2 - 2. * d0));

    vec3 c1 = screen(scene(u1));
    float cd = length(chroma(c1) - ch0);
    float ld = abs(dot(c1 - c0, vec3(.299, .587, .114)));
    mat = max(mat, cd * 1.9 + max(ld - .18, 0.) * .85);
  }
  return vec3(sil, crease, mat);
}

// Staggered hand-carved woodblock chisel relief heightfield (0 = deep gouge trough, 1 = raised ink ridge).
float woodBlockRelief(vec2 flow, float freqY, float freqX, float seed) {
  // Hand-carved waviness along and across the cut rows.
  vec2 wobble = vec2(
    fbm(flow * 3.8 + vec2(seed, 2.7)) - .5,
    fbm(flow * 4.8 + vec2(15.3 + seed, 9.1)) - .5
  );
  vec2 q = flow + wobble * vec2(.045, .017);

  float row = floor(q.y * freqY);
  float fy = fract(q.y * freqY) - .5;

  float rowJitter = hash(vec2(row, 19.3 + seed));
  float rowScale = .82 + .36 * hash(vec2(row + 4.1, 7.9 + seed));
  float along = q.x * freqX * rowScale + rowJitter * 11.3;
  float col = floor(along);
  float fx = fract(along) - .5;

  float cellA = hash(vec2(col, row * 2.7 + seed));
  float cellB = hash(vec2(col * 3.1 + 5.7, row + seed));

  // Subtle curved drift inside each individual chisel cut.
  float bend = (cellA - .5) * .14 * sin(fx * 6.2831);
  float across = clamp(abs(fy + bend) * 2.04, 0., 1.);
  float endDist = clamp(abs(fx) * 2.02, 0., 1.);

  // Pointed almond gouge trough at center (0), rising sharply to uncut wood ridges (1) between rows and stroke tips.
  float height = pow(across, 1.25) * .66 + pow(endDist, 1.85) * .34;

  // Per-gouge depth variation + tiny wood-chip edge chatter.
  height += (cellB - .5) * .19 + (noise(flow * 58. + seed * 5.) - .5) * .075;
  return clamp(height, 0., 1.);
}

vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  vec2 halfSize = vec2(aspect * .5, .5);
  vec2 gp = p - halfSize;

  // Coarse carved-edge warp so shapes feel cut from wood rather than traced digitally.
  vec2 carveWarp = (vec2(fbm(p * 12. + 1.4), fbm(p * 12. + 19.6)) - .5) * .0048;
  vec2 wuv = clamp(uv + carveWarp, vec2(.001), vec2(.999));

  vec3 sc = screen(scene(wuv));
  float lum = dot(sc, vec3(.299, .587, .114));
  float dist = distanceAt(wuv);
  float isObj = solid(wuv);

  // Separate foreground subject (fighter, stump, near tree) from background ground/hills and sky.
  float isFg = smoothstep(10.5, 7.8, dist) * isObj;
  float isHill = smoothstep(13.5, 19.5, dist) * isObj;

  // Horizontal ground plane detection (steady vertical depth slope) so flat earth gets horizontal carved strokes.
  float ddY = (distanceAt(clamp(wuv + vec2(0., texel.y * 2.), vec2(.001), vec2(.999)))
             - distanceAt(clamp(wuv - vec2(0., texel.y * 2.), vec2(.001), vec2(.999)))) / (4. * texel.y * max(dist, 1.));
  float isGround = smoothstep(.42, .85, ddY) * step(uv.y, .52) * isObj;

  // Bold, slightly jagged hand-carved black ink outlines (heavier in shadow, lighter on distant hills).
  float widthNoise = fbm(p * 15. + vec2(3.1, 8.7));
  float shadowHeavy = smoothstep(.78, .22, lum);
  float fgRadius = mix(.0040, .0084, widthNoise * .55 + shadowHeavy * .45);
  vec3 eHero = carvedEdges(wuv, fgRadius);
  vec3 eTight = carvedEdges(wuv, .0034);

  float silInk = smoothstep(.075, .165, eHero.x) * mix(.42, 1., isFg);
  float farSil = smoothstep(.10, .22, eTight.x) * (1. - isFg) * isObj;
  float innerCrease = smoothstep(.048, .12, eTight.y) * isFg * (1. - isGround);
  float seamInk = smoothstep(.26, .54, eHero.z) * isFg * (1. - isGround);
  float outlineInk = max(max(silInk, farSil), max(innerCrease, seamInk));

  // Carved woodblock flow fields:
  // 1) Foreground forms: expressive, curving chisel gouges wrapping around the fighter's cap, coat, stump & tree.
  vec2 fgCenter = vec2(aspect * .44, .54);
  vec2 relFg = p - fgCenter;
  float curveAng = -.32 + relFg.x * .26 - relFg.y * .18;
  mat2 fgRot = mat2(cos(curveAng), -sin(curveAng), sin(curveAng), cos(curveAng));
  vec2 fgFlow = fgRot * p;
  float fgRelief = woodBlockRelief(fgFlow, 31., 6.2, 3.1);

  // 2) Ground & hills: bold horizontal undulating relief cuts following the meadow and hillsides.
  vec2 landFlow = vec2(p.x, p.y + sin(p.x * 3.1 + .6) * .015);
  float landRelief = woodBlockRelief(landFlow, 26., 5.2, 11.7);

  // 3) Sky: clean antique parchment with classic medieval horizontal woodcut sky-lines near the upper rim.
  vec2 skyFlow = vec2(p.x, p.y + sin(p.x * 2.4) * .009);
  float skyRelief = woodBlockRelief(skyFlow, 24., 3.4, 23.5);
  float skyTop = smoothstep(.66, .97, uv.y);
  // Keep clean halo of open sky around the fighter's cap & sword tip so the dark silhouette pops.
  float skyClear = smoothstep(.22, .52, length(p - vec2(aspect * .46, .66)));
  float skyCut = mix(.97, .64, skyTop * skyClear * (.72 + .28 * fbm(p * 3.5 + 5.1)));
  float skyInk = smoothstep(skyCut - .03, skyCut + .03, skyRelief) * smoothstep(.62, .75, uv.y) * (1. - isObj);

  // Choose the active relief field per region.
  float relief = mix(landRelief, fgRelief, isFg * (1. - isGround));

  // Chiaroscuro woodcut tone curve:
  // Deep shadows -> solid black ink blocks; midtones -> coarse tapered gouges; bright lit areas -> bare parchment.
  float tone = clamp((lum - .11) / .70, 0., 1.);
  // Gently boost distant hills so they carry light carved horizontal texture while staying quieter than the hero.
  tone = mix(tone, clamp(tone * .95 + .14, 0., 1.), isHill);

  // Map tone to cut level: darkest values stay solid black ink, brightest highlights become clean bare parchment.
  float cutLevel = smoothstep(.13, .85, tone);

  // Crisp binary print threshold between carved parchment trough and inked raised ridge.
  float shadeInk = smoothstep(cutLevel - .03, cutLevel + .03, relief) * isObj;
  // Guarantee deepest shadow pockets (eyes, under-cap, cast shadows, dark folds) print as bold solid black ink blocks.
  float solidShadow = smoothstep(.19, .11, lum) * isObj;

  // Combine solid shadow blocks, carved chisel shading, bold outlines, and medieval sky streaks.
  float ink = max(max(shadeInk, solidShadow), max(outlineInk, skyInk));

  // Subtle horizontal wood-plank grain skips inside large ink blocks (authentic hand-pressed woodblock texture).
  float plankGrain = noise(vec2(p.x * 18., p.y * 175. + noise(p * 8.) * 2.2));
  float inkSkip = smoothstep(.885, .95, plankGrain) * smoothstep(.38, .82, noise(p * 24. + 4.3)) * (1. - outlineInk * .72);
  ink = clamp(ink - inkSkip * .86, 0., 1.);

  // Hand-carved rough woodblock print border framing the page edge.
  vec2 edgeDist = halfSize - abs(gp);
  float borderJitter = (fbm(p * 24. + 7.4) - .5) * .0085 + (noise(p * 72.) - .5) * .003;
  float minEdge = min(edgeDist.x, edgeDist.y) + borderJitter;
  float outerMargin = smoothstep(.017, .020, minEdge);
  float frameBand = smoothstep(.017, .020, minEdge) * (1. - smoothstep(.034, .037, minEdge));
  // Tiny carved chisel nicks along the outer woodblock frame.
  float frameNick = smoothstep(.85, .93, noise(p * 56. + 13.1)) * smoothstep(.56, .82, noise(p * 18.));
  float borderInk = clamp(frameBand - frameNick * .72, 0., 1.);

  // Clip scene ink cleanly inside the woodblock border so the outer parchment margin stays raw.
  float finalInk = max(ink * outerMargin, borderInk);
  // Final crisp two-tone print edge (no soft gray washes!).
  finalInk = smoothstep(.42, .58, finalInk);

  // Warm antique aged parchment paper with subtle laid-paper fiber & gentle edge aging.
  float vig = length(gp / halfSize);
  float paperMottle = fbm(p * 5.2 + 2.3);
  float laidLines = noise(vec2(p.x * 14., p.y * 190.)) * .5 + noise(p * 140.) * .5;
  vec3 warmParchment = mix(vec3(.945, .898, .792), vec3(.875, .805, .668), smoothstep(.35, 1.35, vig));
  warmParchment *= .955 + .055 * paperMottle + (laidLines - .5) * .038;

  // Deep rich charcoal-black printer's ink (#161210).
  vec3 blockInk = vec3(.086, .071, .063) * (.94 + .12 * noise(p * 95.));

  return mix(warmParchment, blockInk, finalInk);
}
`,
      },
    },
  },
});
