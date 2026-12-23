import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Blueprint',
  summary: 'White technical lines on blue grid',
  meaning:
    'The scene is drawn as crisp white drafting outlines over a deep blue sheet with a fine measurement grid. Forms read cleanly by contour and light technical shading rather than full color, like an architectural plan or engineering drawing.',
  ask: 'Use a blueprint style: crisp 1 to 2 pixel white contours over deep Prussian blue paper with a fine square grid and faint shadow lines, no full color or visible triangle mesh.',
  right: [
    'Crisp white contours over deep blueprint blue',
    'Fine square drafting grid and border ticks',
    'Clean technical line weights with subtle form cues',
  ],
  wrong: [
    'Black outlines on plain white paper with no grid (that is line art)',
    'Hollow glowing triangle edges showing back faces (that is wireframe)',
    'Solid colored faceted triangles (that is flat shading)',
  ],
  searches:
    'schematic architectural engineering draft drafting technical drawing cad cyanotype grid white lines blue paper plan diagram elevation',
  confusedWith: ['line-art', 'wireframe', 'flat-shading', 'chalkboard'],
  order: 83,
  picture: {
    kind: 'scene',
    still: 0.5,
    camera: { from: [1.15, 1.72, 7.35], at: [0.14, 1.04, 0.0], height: 2.38, width: 2.82 },
    look: {
      effect: {
        depth: true,
        glsl: /* glsl */ `
vec3 chroma(vec3 c) {
  return c / (c.r + c.g + c.b + .08);
}

// Measures outer silhouette jump, inverse-depth surface crease, and material boundary.
vec3 sampleEdges(vec2 uv, float pxRadius) {
  float d0 = distanceAt(uv);
  float iz0 = 1. / max(d0, .15);
  vec3 s0 = screen(scene(uv));
  vec3 ch0 = chroma(s0);
  float l0 = dot(s0, vec3(.299, .587, .114));
  float sol0 = solid(uv);

  float sil = 0.;
  float crease = 0.;
  float matEdge = 0.;

  for (int i = 0; i < 4; i++) {
    float a = float(i) * .785398;
    vec2 dir = vec2(cos(a), sin(a)) * texel * pxRadius;
    vec2 u1 = clamp(uv + dir, vec2(.001), vec2(.999));
    vec2 u2 = clamp(uv - dir, vec2(.001), vec2(.999));

    float d1 = distanceAt(u1);
    float d2 = distanceAt(u2);
    float iz1 = 1. / max(d1, .15);
    float iz2 = 1. / max(d2, .15);

    // Relative depth discontinuity (silhouette & overlapping part contours).
    float rel1 = abs(d1 - d0) / max(min(d1, d0), .5);
    float rel2 = abs(d2 - d0) / max(min(d2, d0), .5);
    float skyEdge = abs(solid(u1) - sol0) + abs(solid(u2) - sol0);
    sil = max(sil, max(max(rel1, rel2), skyEdge * .65));

    // Second derivative of inverse depth: zero on flat planes, spikes sharply on creases/rims.
    float lap = abs(iz1 + iz2 - 2. * iz0) * d0;
    crease = max(crease, lap);

    // Material color seam (chromaticity jump + sharp dark/light seams like eyes and cap band).
    vec3 s1 = screen(scene(u1));
    vec3 s2 = screen(scene(u2));
    float cd = max(length(chroma(s1) - ch0), length(chroma(s2) - ch0));
    float ld = max(abs(dot(s1, vec3(.299, .587, .114)) - l0), abs(dot(s2, vec3(.299, .587, .114)) - l0));
    matEdge = max(matEdge, cd * 2.1 + max(ld - .15, 0.) * 1.1);
  }

  return vec3(sil, crease, matEdge);
}

float lineMask(float dist, float halfWidth, float px) {
  return 1. - smoothstep(max(halfWidth - px * .75, 0.), halfWidth + px * .75, dist);
}

vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  vec2 halfSize = vec2(aspect * .5, .5);
  vec2 gp = p - halfSize;
  float px = texel.y;

  // Deep Prussian blueprint paper with subtle cyanotype tonal depth and fine matte grain.
  float vig = length(gp / halfSize);
  vec3 paperCenter = vec3(.076, .352, .662);
  vec3 paperEdge = vec3(.034, .202, .440);
  vec3 paper = mix(paperCenter, paperEdge, smoothstep(.15, 1.28, vig));

  float mottle = noise(p * 4.5 + 1.7) * .55 + noise(p * 11. + 8.3) * .45;
  float grain = (noise(p * 190.) - .5) * .042 + (hash(floor(uv / texel)) - .5) * .016;
  paper *= .93 + .11 * mottle + grain;

  // Square drafting coordinate grid (major cells = 0.20, minor subdivisions = 0.05).
  float majorStep = .20;
  float minorStep = .05;
  vec2 majCell = abs(mod(gp + majorStep * .5, majorStep) - majorStep * .5);
  vec2 minCell = abs(mod(gp + minorStep * .5, minorStep) - minorStep * .5);

  float majLine = max(lineMask(majCell.x, px * .68, px), lineMask(majCell.y, px * .68, px));
  float minLine = max(lineMask(minCell.x, px * .42, px), lineMask(minCell.y, px * .42, px));

  // Fine crosshair ticks at major grid intersections.
  float crossArm = .012;
  float crossX = lineMask(majCell.y, px * .75, px) * step(majCell.x, crossArm);
  float crossY = lineMask(majCell.x, px * .75, px) * step(majCell.y, crossArm);
  float crossTick = max(crossX, crossY);

  // Drafting sheet border, inner hairline rule, and margin ruler ticks.
  vec2 edgeDist = halfSize - abs(gp);
  float minEdge = min(edgeDist.x, edgeDist.y);
  float insideSheet = step(.032, minEdge);
  float outerBorder = lineMask(abs(minEdge - .032), px * .95, px);
  float innerBorder = lineMask(abs(minEdge - .042), px * .45, px) * step(.032, minEdge);

  // Dimension scale ticks along bottom and left borders.
  float botTickZone = step(.032, edgeDist.y) * step(edgeDist.y, .054) * step(gp.y, 0.) * step(.045, edgeDist.x);
  float leftTickZone = step(.032, edgeDist.x) * step(edgeDist.x, .054) * step(gp.x, 0.) * step(.045, edgeDist.y);
  float botMajorZone = step(.032, edgeDist.y) * step(edgeDist.y, .064) * step(gp.y, 0.) * step(.045, edgeDist.x);
  float leftMajorZone = step(.032, edgeDist.x) * step(edgeDist.x, .064) * step(gp.x, 0.) * step(.045, edgeDist.y);
  float ticks = max(
    lineMask(minCell.x, px * .5, px) * botTickZone,
    lineMask(minCell.y, px * .5, px) * leftTickZone
  );
  ticks = max(ticks, max(
    lineMask(majCell.x, px * .75, px) * botMajorZone,
    lineMask(majCell.y, px * .75, px) * leftMajorZone
  ));

  // Clean schematic spec block in the open top-right corner (never overlaps the subject or stump).
  vec2 tr = halfSize - vec2(gp.x, gp.y) - vec2(.042, .042);
  float inBoxX = step(0., tr.x) * step(tr.x, .23);
  float inBoxY = step(0., tr.y) * step(tr.y, .072);
  float titleBox = max(
    max(lineMask(abs(tr.x - .23), px * .68, px) * inBoxY, lineMask(abs(tr.y - .072), px * .68, px) * inBoxX),
    max(
      lineMask(abs(tr.y - .034), px * .45, px) * inBoxX,
      lineMask(abs(tr.x - .095), px * .45, px) * step(.034, tr.y) * step(tr.y, .072)
    )
  );
  float inTitleArea = inBoxX * inBoxY;

  // Scene geometry depth, horizontal ground detection, and luminance cues.
  float dist = distanceAt(uv);
  float isObj = solid(uv);
  vec3 sc = screen(scene(uv));
  float lum = dot(sc, vec3(.299, .587, .114));

  // Detect the flat horizontal ground plane via its steady vertical depth slope so cast shadows never tint the paper.
  float ddY = (distanceAt(clamp(uv + vec2(0., texel.y * 2.), vec2(.001), vec2(.999)))
             - distanceAt(clamp(uv - vec2(0., texel.y * 2.), vec2(.001), vec2(.999)))) / (4. * texel.y * max(dist, 1.));
  float ddX = (distanceAt(clamp(uv + vec2(texel.x * 2., 0.), vec2(.001), vec2(.999)))
             - distanceAt(clamp(uv - vec2(texel.x * 2., 0.), vec2(.001), vec2(.999)))) / (4. * texel.x * max(dist, 1.));
  float isGround = smoothstep(.48, .95, ddY) * smoothstep(.45, .15, abs(ddX)) * step(uv.y, .50) * isObj;

  // Standing foreground subjects (fighter, sword, stump, near tree) vs midground/background hills.
  float isHero = smoothstep(12.2, 9.6, dist) * isObj * (1. - isGround);
  float isMid = smoothstep(32., 13., dist) * isObj * (1. - isGround);

  // Detect contours at two tight pixel radii for razor-sharp, anti-aliased drafting ink.
  vec3 eTight = sampleEdges(uv, 1.05);
  vec3 eBold = sampleEdges(uv, 1.75);

  float outerSil = smoothstep(.045, .125, eBold.x);
  float innerSil = smoothstep(.011, .034, eTight.x) * (1. - isGround);
  float creaseLine = smoothstep(.009, .034, eTight.y) * (1. - isGround);
  float seamLine = smoothstep(.11, .30, eTight.z) * (1. - isGround);

  // Primary bold white outer silhouettes + crisp medium white internal part contours on hero forms.
  float heroSil = outerSil * smoothstep(12.2, 9.6, dist);
  float heroDetail = max(innerSil * .90, max(creaseLine * .82, seamLine * .80)) * isHero;
  float heroLine = max(heroSil, heroDetail);

  // Secondary pale-cyan elevation lines for background hill & horizon.
  float bgSil = smoothstep(.045, .16, eTight.x) * isMid * (1. - isHero);
  float skyHorizon = smoothstep(.22, .75, eTight.x) * (1. - heroSil) * .42;
  float bgLine = max(bgSil * .45, skyHorizon);

  float totalLine = clamp(max(heroLine, bgLine), 0., 1.);

  // Subtle translucent technical fill and delicate 45-degree drafting hatch ONLY inside standing 3D forms.
  float litTone = smoothstep(.20, .86, lum);
  float shadeTone = smoothstep(.56, .14, lum);

  float diag = (gp.x + gp.y) * 108.;
  float hatchDist = abs(fract(diag) - .5) / 108.;
  float hatchLine = lineMask(hatchDist, px * .40, px) * shadeTone * isHero * .24;

  // Compose blueprint sheet: paper + grid (gently dimmed behind standing hero forms) + subtle form wash + crisp white lines.
  vec3 gridTint = vec3(.58, .85, 1.);
  vec3 whiteInk = vec3(.97, .99, 1.);

  float gridAtten = mix(1., .34, isHero) * insideSheet * (1. - inTitleArea * .85);
  float gridAlpha = clamp(minLine * .11 + majLine * .26 + crossTick * .38, 0., .55) * gridAtten;

  vec3 col = mix(paper, gridTint, gridAlpha);

  // Subtle architectural form wash on standing objects so 3D volume reads cleanly without looking solid-painted.
  vec3 heroWash = mix(vec3(.044, .232, .485), vec3(.145, .485, .835), litTone);
  col = mix(col, heroWash, isHero * .42);
  col = mix(col, gridTint, hatchLine);

  // Crisp drafting linework on top (clipped cleanly inside the outer sheet border).
  vec3 lineColor = mix(gridTint, whiteInk, smoothstep(.28, .72, totalLine));
  col = mix(col, lineColor, totalLine * insideSheet * (1. - inTitleArea));

  // Drafting sheet border, margin ticks, and corner spec block rules.
  float sheetRules = clamp(max(max(outerBorder * .90, innerBorder * .44), max(ticks * .74, titleBox * .70)), 0., 1.);
  col = mix(col, whiteInk, sheetRules);

  return col;
}`,
      },
    },
  },
});
