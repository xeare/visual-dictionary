import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Dappled canopy',
  summary: 'Soft sunspots filtering through forest leaves',
  meaning:
    'Soft pools of warm sunlight slip through gaps in overhead tree leaves, dappling the forest floor and gently swaying in the breeze. It makes shaded woods feel alive instead of flat and overcast.',
  ask: 'Add dappled canopy lighting: project soft-edged pools of warm sunlight covering 25 to 45 percent of the forest floor, drifting gently with the breeze, instead of crisp geometric slats or flat even shade.',
  right: [
    'Warm, soft-edged sun pools follow the curves of rocks, roots, and ground',
    'Overlapping spots of varied size drift gently as if leaves sway overhead',
  ],
  wrong: [
    'Sharp geometric bars or window shapes (that is a gobo)',
    'Huge patches drifting across distant hills (that is cloud shadows)',
    'Uniform flat shade with no warm sunlight breaking through',
  ],
  searches:
    'komorebi dappled light forest sunlight leaves shade woodland filtering spots sunbeams canopy patches glade trees moss',
  confusedWith: ['gobo', 'cloud-shadows'],
  order: 120,
  picture: {
    kind: 'painted',
    still: 1.4,
    glsl: /* glsl */ `
float pathCenter(float z) { return .52 * sin(z * .42 + .35); }

float groundY(vec2 xz) {
  float dPath = abs(xz.x - pathCenter(xz.y));
  float bank = .22 * smoothstep(.42, 1.55, dPath);
  float hills = .14 * noise(xz * .55 + 2.1) + .05 * noise(xz * 1.6 + 5.3);
  return bank + hills - .12;
}

float rock(vec3 p, vec3 c, vec3 r, float seed) {
  vec3 q = (p - c) / r;
  float n = (noise(q * 2.2 + seed) - .5) * .20;
  return (length(q) - 1. + n) * min(r.x, min(r.y, r.z)) * .85;
}

float trunk(vec3 p, vec2 at, float rad) {
  vec2 q = p.xz - at;
  float flare = rad * (1. + .50 * exp(-max(p.y, 0.) * 1.6));
  float bark = .018 * sin(atan(q.y, q.x) * 10. + noise(p.xz * 4.) * 3.);
  return length(q) - flare + bark;
}

float rocksDist(vec3 p) {
  float b1 = rock(p, vec3(-1.38, .18, 1.05), vec3(.66, .42, .54), 1.3);
  float b2 = rock(p, vec3(1.42, .24, -.45), vec3(.78, .48, .62), 4.7);
  float b3 = rock(p, vec3(-1.10, .10, -1.65), vec3(.52, .32, .44), 8.2);
  float b4 = rock(p, vec3(1.15, .14, 1.75), vec3(.48, .30, .42), 11.5);
  return min(min(b1, b2), min(b3, b4));
}

float woodDist(vec3 p) {
  float t1 = trunk(p, vec2(-2.25, -.75), .35);
  float t2 = trunk(p, vec2(2.35, -1.75), .38);
  float t3 = trunk(p, vec2(-1.45, -4.6), .36);
  float t4 = trunk(p, vec2(1.55, -5.1), .35);
  float t5 = trunk(p, vec2(-.1, -6.6), .40);
  float r1 = capsule(p, vec3(-2.05, .28, -.75), vec3(-.72, .01, -.15), .105);
  float r2 = capsule(p, vec3(-2.1, .22, -.55), vec3(-1.05, .04, .55), .09);
  float r3 = capsule(p, vec3(2.1, .30, -1.65), vec3(.88, .02, -1.05), .105);
  return min(min(min(t1, t2), min(min(t3, t4), t5)), min(r1, min(r2, r3)));
}

float map(vec3 p) {
  float g = p.y - groundY(p.xz);
  float d = blend(g, rocksDist(p), .14);
  return blend(d, woodDist(p), .14);
}

// Soft organic sun-coin clusters projected through swaying overhead leaves
float leafGaps(vec2 uv, float scale, vec2 drift, float seed) {
  vec2 q = uv * scale + drift;
  vec2 cell = floor(q), f = fract(q);
  float sum = 0.;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = cell + vec2(i, j);
      float h1 = hash(g + seed);
      float h2 = hash(g + seed + 17.3);
      float h3 = hash(g + seed + 41.7);
      if (h3 < .38) continue;
      vec2 center = vec2(i, j) + .12 + .76 * vec2(h1, h2);
      vec2 diff = f - center;
      diff *= turn(h1 * 6.283);
      diff.x *= mix(1.05, 1.55, h2);
      float rad = mix(.34, .68, h3);
      // Soft penumbra falloff like real solar pinhole discs
      float d = length(diff) / rad;
      float coin = exp(-d * d * 2.4) * smoothstep(1.15, .15, d);
      sum = max(sum, coin);
    }
  }
  return sum;
}

float dappledLight(vec3 at, vec3 lightDir) {
  vec3 u = normalize(cross(lightDir, vec3(0., 0., 1.)));
  vec3 v = cross(u, lightDir);
  vec2 uv = vec2(dot(at, u), dot(at, v)) + vec2(.45, -.35);

  // Gentle breeze sway across two canopy layers
  vec2 sway1 = vec2(sin(time * .72) * .16, cos(time * .58) * .10);
  vec2 sway2 = vec2(sin(time * .92 + 1.8) * .22, cos(time * .75 + .9) * .14);
  vec2 warp = vec2(fbm(uv * 1.1 + sway1) - .5, fbm(uv * 1.1 + 8.4 - sway2) - .5) * .65;

  // Large organic canopy openings vs dense shaded boughs
  float macroOpen = smoothstep(.32, .68, fbm((uv + warp * .45) * .42 + sway1 * .35 + 2.4));
  // Overlapping soft leaf-gap pools of varied scale
  float bigPools = leafGaps(uv + warp * .75, .72, sway1 * .6, 3.1);
  float midCoins = leafGaps(uv - warp * .55, 1.45, sway2 * .85, 14.7);
  float fineFlecks = smoothstep(.46, .78, fbm((uv + warp) * 2.4 + sway2 * 1.1 + 5.2));

  float pattern = max(bigPools * .95, midCoins * .78);
  pattern = mix(pattern * .18, max(pattern, fineFlecks * .72), macroOpen);
  return smoothstep(.14, .82, pattern);
}

vec3 picture(vec2 p) {
  vec3 from = vec3(0., 2.22, 4.55);
  vec3 look = vec3(0., .24, -1.65);
  vec3 way = ray(p, from, look, 1.62);
  vec3 lightDir = normalize(vec3(.52, .80, -.30));

  // Deep shaded woodland mist — identical in both "without" and "with"
  vec3 mist = mix(vec3(.07, .12, .085), vec3(.14, .21, .14), smoothstep(-.05, .48, way.y));

  float t = march(from, way, 18.);
  if (t < 0.) return mist;

  vec3 at = from + way * t;
  vec3 n = normalAt(at);
  float ao = occlusion(at, n);

  // Clean material classification from actual geometry distances
  float gDist = at.y - groundY(at.xz);
  float rDist = rocksDist(at);
  float wDist = woodDist(at);
  float isWood = smoothstep(.07, -.02, wDist - min(gDist, rDist));
  float isRock = smoothstep(.07, -.02, rDist - gDist) * (1. - isWood);

  float dPath = abs(at.x - pathCenter(at.z)) + .16 * (noise(at.xz * 2.2) - .5);
  float onPath = smoothstep(.62, .26, dPath);

  // Rich forest textures
  float grain = fbm(at.xz * 6.5);
  float litter = smoothstep(.66, .82, noise(at.xz * 18. + 3.));
  vec3 dirtCol = mix(vec3(.20, .135, .085), vec3(.30, .21, .135), grain);
  dirtCol = mix(dirtCol, vec3(.31, .19, .08), litter * .42);

  vec3 mossCol = mix(vec3(.08, .20, .055), vec3(.17, .33, .075), fbm(at.xz * 4.5 + 7.));
  mossCol = mix(mossCol, vec3(.25, .31, .08), smoothstep(.62, .85, noise(at.xz * 12.)) * .35);

  vec3 stoneCol = mix(vec3(.21, .23, .22), vec3(.33, .34, .32), fbm(at.xz * 5. + at.y * 4.));
  float rockMoss = smoothstep(.35, .70, n.y + .25 * (noise(at.xz * 4.5) - .5));
  vec3 boulderCol = mix(stoneCol, mossCol * 1.08, rockMoss);

  float barkTex = fbm(vec2(atan(at.z, at.x) * 4.5 + at.x * 2., at.y * 3.8));
  vec3 barkCol = mix(vec3(.11, .08, .055), vec3(.22, .16, .105), barkTex);
  barkCol = mix(barkCol, mossCol * .82, smoothstep(.28, -.05, gDist) * smoothstep(.2, .85, n.y) * .55);

  vec3 albedo = mix(mossCol, dirtCol, onPath);
  albedo = mix(albedo, boulderCol, isRock);
  albedo = mix(albedo, barkCol, isWood);

  // Base cool overcast forest shade — identical in both "without" and "with"
  vec3 coolAmbient = mix(vec3(.22, .31, .29), vec3(.39, .50, .46), .5 + .5 * n.y);
  vec3 c = albedo * coolAmbient * (.42 + .58 * ao);

  // Dappled canopy sunlight — the single added element when on == 1
  if (on > .5) {
    float nl = max(dot(n, lightDir), 0.);
    float sh = shadow(at + n * .02, lightDir, .18);
    float dapple = dappledLight(at, lightDir);
    vec3 sunCol = vec3(3.35, 2.65, 1.25);
    // Warm luminous golden-green sunlit pools + gentle leaf-filtered bounce around them
    c += albedo * sunCol * nl * sh * dapple;
    c += albedo * vec3(.42, .48, .12) * (.35 + .65 * nl) * sh * smoothstep(.04, .58, dapple) * .32;
  }

  return mix(c, mist, smoothstep(6.5, 16.5, t));
}
`,
  },
});
