import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Visual hierarchy',
  summary: 'Hero stands out, rest steps back',
  meaning:
    "Elements are ranked from most to least important using size, brightness, and contrast. The viewer's eye goes straight to the main subject first, then supporting shapes, then quiet background details, instead of everything shouting at once.",
  ask: 'Use clear visual hierarchy: make the primary hero largest and brightest, step secondary supports down 40 to 50 percent in size and contrast, and keep tertiary details small and quiet, never competing equally.',
  right: [
    'Your eye snaps straight to the main focal point first',
    'Supporting shapes and small details step down cleanly in size and loudness',
  ],
  wrong: [
    'Every object is the same size and brightness, fighting for attention',
    'Background clutter looks just as loud as the goal (too much set dressing)',
  ],
  searches:
    'priority focal point attention order cluttered competing noisy importance eye busy primary secondary tertiary emphasis dominant read glance',
  confusedWith: [
    'scale-reference',
    'set-dressing',
    'pattern-break',
    'triangular-composition',
    'big-medium-small',
  ],
  order: 55,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 col;

void layer(float d, vec3 c, float ao) {
  col = mix(col * mix(ao, 1., smoothstep(0., .03, d)), c, smoothstep(.004, -.004, d));
}

void drawPillar(vec2 p, vec2 base, float sc, vec3 stone, vec3 glowCol, float glowStr, float rimDir) {
  vec2 q = (p - base) / sc;
  float plinth = box(q - vec2(0., .04), vec2(.095, .04), .008);
  float shaft = box(q - vec2(0., .30), vec2(.062, .23), .006);
  float cap = box(q - vec2(0., .55), vec2(.092, .035), .008);
  float d = min(plinth, min(shaft, cap));
  float shade = .78 + .28 * clamp(-q.x / .07, -1., 1.) * .5;
  // Subtle vertical fluting
  float flute = .94 + .06 * cos(q.x * 95.);
  vec3 c = stone * shade * flute;
  // Warm bounce rim on inner side toward shrine
  float rim = smoothstep(.02, .062, q.x * rimDir) * step(abs(q.y - .30), .24);
  c += vec3(.55, .36, .12) * rim * (on > .5 ? .38 : .0);
  layer(d * sc, c, .72);

  // Brazier orb atop pillar
  vec2 orbP = q - vec2(0., .645);
  float orb = length(orbP) - .052;
  float halo = exp(-length(orbP) * 9.5) * glowStr;
  col += glowCol * halo;
  layer(orb * sc, mix(glowCol, vec3(1.15, 1.1, .95), smoothstep(.05, .0, length(orbP))), .85);
}

void drawBanner(vec2 p, vec2 base, float sc, vec3 poleCol, vec3 clothCol, vec3 trimCol) {
  vec2 q = (p - base) / sc;
  float pole = box(q - vec2(0., .33), vec2(.012, .33), .003);
  float bar = box(q - vec2(0., .61), vec2(.10, .012), .004);
  layer(min(pole, bar) * sc, poleCol, .8);

  // Swallowtail pennant
  vec2 fq = q - vec2(0., .37);
  float rect = box(fq, vec2(.082, .22), .004);
  float notch = -(fq.y + .15 + abs(fq.x) * .85);
  float flag = max(rect, notch);
  float stripe = step(abs(fq.y - .04), .028) + step(abs(fq.x), .016) * step(fq.y, .14) * step(-.06, fq.y);
  vec3 c = mix(clothCol, trimCol, clamp(stripe, 0., 1.));
  c *= .88 + .12 * sin(fq.x * 28. + fq.y * 8.);
  layer(flag * sc, c, .78);
}

void drawCrate(vec2 p, vec2 base, float sc, vec3 bodyCol, vec3 trimCol, vec3 gemCol, float gemGlow) {
  vec2 q = (p - base) / sc;
  float b = box(q - vec2(0., .16), vec2(.15, .16), .016);
  float frame = max(b, -box(q - vec2(0., .16), vec2(.118, .128), .008));
  float crossBar = max(b, abs(q.x - (q.y - .16) * .9) - .018);
  vec3 c = bodyCol * (.85 + .18 * smoothstep(-.14, .14, q.y - .16));
  c = mix(c, trimCol, smoothstep(.004, -.004, min(frame, crossBar)));
  layer(b * sc, c, .72);

  // Center emblem / gem
  vec2 gq = q - vec2(0., .16);
  float gem = (abs(gq.x) + abs(gq.y) * .8) - .045;
  col += gemCol * exp(-length(gq) * 11.) * gemGlow;
  layer(gem * sc, mix(gemCol, vec3(1.15), smoothstep(.04, .0, length(gq))), .9);
}

void drawShrine(vec2 p, vec2 base, float sc, vec3 stoneCol, vec3 recessCol, vec3 goldCol, float heroGlow) {
  vec2 q = (p - base) / sc;

  // Tight local golden backglow right around the hero shrine (keeps outer sky identical)
  vec2 coreP = q - vec2(0., .44);
  float backGlow = exp(-length(coreP * vec2(1.35, 1.05)) * 5.2) * heroGlow;
  col += vec3(1.0, .62, .14) * backGlow * .58;

  // Stepped dais
  float step1 = box(q - vec2(0., .03), vec2(.30, .03), .006);
  float step2 = box(q - vec2(0., .08), vec2(.24, .025), .006);
  layer(min(step1, step2) * sc, stoneCol * .92, .7);

  // Outer arch silhouette
  float archLower = box(q - vec2(0., .36), vec2(.21, .27), .01);
  float archTop = length(q - vec2(0., .60)) - .21;
  float crown = (abs(q.x) * 1.15 + abs(q.y - .83)) - .075;
  float outerArch = min(min(archLower, archTop), crown);
  float archShade = .82 + .22 * smoothstep(-.2, .2, -q.x) + .12 * smoothstep(.1, .8, q.y);
  vec3 archC = stoneCol * archShade;
  // Golden trim ring inside arch border
  float innerLower = box(q - vec2(0., .35), vec2(.145, .24), .008);
  float innerTop = length(q - vec2(0., .56)) - .145;
  float innerHole = min(innerLower, innerTop);
  float trim = smoothstep(.022, .004, abs(innerHole - .015));
  archC = mix(archC, goldCol * 1.05, trim * (on > .5 ? .95 : .35));
  layer(outerArch * sc, archC, .65);

  // Deep dark recessed portal interior for crisp value contrast
  layer(innerHole * sc, recessCol, 1.);

  // Tight inner halo inside portal so dark recess stays deep around edges
  float portalGlow = exp(-length(coreP * vec2(2.0, 1.35)) * 7.5) * (.25 + .90 * heroGlow);
  col += goldCol * portalGlow * smoothstep(.02, -.02, innerHole);

  // Floating faceted diamond crystal
  vec2 cq = q - vec2(0., .44);
  float crystal = (abs(cq.x) * 1.55 + abs(cq.y) * .85) - .125;
  vec3 crysCol = mix(goldCol, vec3(1.5, 1.35, .85), smoothstep(.11, .0, length(cq * vec2(1.2, .7))));
  if (cq.x > 0.) crysCol *= .84;
  if (cq.y < 0.) crysCol *= .90;
  layer(crystal * sc, crysCol, .95);
}

vec3 picture(vec2 p) {
  // Deep plum-indigo twilight sky (identical in both)
  col = mix(vec3(.24, .13, .27), vec3(.07, .04, .12), smoothstep(-.55, .95, p.y));
  // Soft distant sanctuary mountains
  float hills = p.y + .42 - .14 * sin(p.x * 1.9 + .6) - .07 * cos(p.x * 4.3);
  col = mix(col, vec3(.13, .08, .18), smoothstep(.008, -.008, hills));

  // Stone courtyard ground (identical framing in both)
  float floorY = -.50;
  if (p.y < floorY) {
    float depth = clamp((floorY - p.y) / .52, 0., 1.);
    vec3 ground = mix(vec3(.17, .12, .21), vec3(.10, .07, .14), depth);
    // Perspective courtyard flagstones
    float gx = p.x / (.38 + depth * 1.15);
    float tile = smoothstep(.025, .0, abs(fract(gx * 2.4) - .5) - .46) +
                 smoothstep(.025, .0, abs(fract(depth * 5.5) - .5) - .46);
    ground *= 1. - .16 * clamp(tile, 0., 1.);
    col = ground;
  }
  // Subtle horizon stone curb
  layer(abs(p.y - floorY) - .012, vec3(.21, .16, .25), .85);

  if (on < .5) {
    // WITHOUT HIERARCHY: all 7 objects at nearly the same medium size,
    // evenly spaced, and equally loud & saturated — total visual chaos
    float y = -.52;
    drawCrate (p, vec2(-1.05, y - .01), 1.25, vec3(.10, .68, .78), vec3(.75, .96, 1.0), vec3(.15, .95, .95), .55);
    drawBanner(p, vec2(-.70,  y),       .86,  vec3(.88, .72, .25), vec3(.92, .16, .42), vec3(1.0, .86, .20));
    drawPillar(p, vec2(-.35,  y),       .86,  vec3(.24, .74, .34), vec3(.35, 1.0, .42), .62, 1.);
    drawShrine(p, vec2( .00,  y),       .74,  vec3(.88, .48, .14), vec3(.28, .14, .10), vec3(1.0, .68, .16), .30);
    drawPillar(p, vec2( .35,  y),       .86,  vec3(.22, .52, .94), vec3(.28, .72, 1.0), .62, -1.);
    drawBanner(p, vec2( .70,  y),       .86,  vec3(.88, .72, .25), vec3(.78, .22, .92), vec3(1.0, .86, .20));
    drawCrate (p, vec2( 1.05, y - .01), 1.25, vec3(.78, .66, .12), vec3(1.0, .94, .42), vec3(.98, .92, .18), .55);
  } else {
    // WITH VISUAL HIERARCHY:
    // Tight warm golden light spill right under the hero shrine
    if (p.y < floorY) {
      float spill = exp(-length((p - vec2(0., floorY - .06)) * vec2(2.3, 4.5)) * 2.8);
      col += vec3(.85, .52, .14) * spill * .42;
    }

    // Tier 3 (Tertiary): small, quiet, low-contrast banners tucked back
    drawBanner(p, vec2(-.92, -.50), .50, vec3(.16, .12, .21), vec3(.21, .14, .25), vec3(.27, .20, .31));
    drawBanner(p, vec2( .92, -.50), .50, vec3(.16, .12, .21), vec3(.21, .14, .25), vec3(.27, .20, .31));

    // Tier 2 (Secondary): medium muted flanking stone pillars framing the hero
    drawPillar(p, vec2(-.58, -.53), .84, vec3(.23, .18, .29), vec3(.50, .36, .22), .10, 1.);
    drawPillar(p, vec2( .58, -.53), .84, vec3(.23, .18, .29), vec3(.50, .36, .22), .10, -1.);

    // Tier 1 (Primary): large, luminous, vivid golden hero shrine at highest contrast
    drawShrine(p, vec2(0., -.55), 1.48, vec3(.32, .24, .37), vec3(.04, .02, .07), vec3(1.22, .84, .18), 1.05);

    // Tier 3 (Tertiary): small, quiet foreground crates near the outer edges
    drawCrate(p, vec2(-1.08, -.66), .48, vec3(.15, .11, .19), vec3(.22, .17, .26), vec3(.26, .21, .30), .0);
    drawCrate(p, vec2( 1.08, -.66), .48, vec3(.15, .11, .19), vec3(.22, .17, .26), vec3(.26, .21, .30), .0);
  }

  return col;
}
`,
  },
});
