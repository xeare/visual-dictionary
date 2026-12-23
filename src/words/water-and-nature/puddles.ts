import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Puddles',
  summary: 'Shallow mirror pools in low spots',
  meaning:
    'Shallow pools of rainwater collect in the lowest dips of uneven ground, forming flat mirrors that reflect the sky and overhead shapes while higher dry patches stay matte.',
  ask: 'Add puddles: fill only the low hollows of uneven ground with flat, mirror-smooth water that reflects the sky and overhead shapes, leaving narrow damp rims and dry, matte raised ground between them.',
  right: [
    'Pools sit strictly in low dips with organic shapes',
    'Water surface is flat and mirrors the sky and overhead shapes',
    'Raised stones between puddles stay dry and matte',
  ],
  wrong: [
    'The entire ground turned dark and glossy (that is wetness)',
    'A full lake or sea with wavy reflections (that is water reflections)',
    'Puddles sitting on top of raised bumps instead of hollows',
  ],
  searches:
    'rain pools standing water mirror cobblestone hollows after storm street rainwater dips courtyard reflection',
  confusedWith: ['wetness', 'water-reflections'],
  order: 35,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
vec3 skyAndClouds(vec3 way) {
  float h = max(way.y, 0.);
  vec3 c = mix(vec3(.22, .48, .82), vec3(.04, .18, .58), smoothstep(0., .65, h));
  // Warm sun glow in the upper right
  vec3 sunDir = normalize(vec3(.55, .62, -.56));
  float sunDot = max(dot(way, sunDir), 0.);
  c += vec3(.95, .78, .52) * pow(sunDot, 12.) * .26;
  c += vec3(1.2, 1.05, .80) * pow(sunDot, 140.) * .55;
  // Crisp white cumulus clouds
  vec2 uv = way.xz / (h + .26);
  float cl = fbm(uv * vec2(.48, .62) + vec2(1.4, -0.5));
  float cl2 = fbm(uv * vec2(.95, 1.1) + vec2(-2.1, 2.8));
  float cloud = smoothstep(.52, .70, cl * .72 + cl2 * .36) * smoothstep(.04, .24, h);
  vec3 cloudCol = mix(vec3(.42, .52, .68), vec3(.96, .95, .93), smoothstep(.46, .72, cl));
  c = mix(c, cloudCol, cloud * .95);
  return c;
}

vec3 sceneAbove(vec3 from, vec3 way) {
  vec3 sky = skyAndClouds(way);
  // Courtyard stone archway wall at z = -5.6
  if (way.z >= -.001) return sky;
  float t = (-5.6 - from.z) / way.z;
  if (t < 0.) return sky;
  vec2 q = (from + way * t).xy;
  // Wall top silhouette: tall central arch gable, lower side walls so sky reflects widely
  float centerWall = step(abs(q.x), 1.95) * 2.48;
  float sideWall = 1.38 + .06 * smoothstep(1.95, 2.15, abs(q.x));
  float wallH = max(centerWall, sideWall);
  if (q.y > wallH + .16 || q.y < -.05) return sky;

  // Semicircular arch opening in the center
  vec2 archP = q - vec2(0., 1.05);
  float inArch = step(abs(q.x), 1.04) * step(q.y, 1.05) + step(length(archP), 1.04) * step(1.05, q.y);
  if (inArch > .5) {
    // Distant sunlit hills seen through the arch
    float hill = .34 + .14 * sin(q.x * 1.4 + .6) + .05 * noise(vec2(q.x * 4., 2.));
    if (q.y < hill) return mix(vec3(.14, .26, .16), vec3(.24, .36, .22), smoothstep(0., hill, q.y));
    // Hanging iron lantern with warm glowing glass at top of the arch
    float chain = smoothstep(.022, .01, abs(q.x)) * step(1.68, q.y) * step(q.y, 2.10);
    vec2 lp = q - vec2(0., 1.56);
    float lampBody = smoothstep(.01, -.01, box(lp, vec2(.105, .14), .03));
    float lampCap = smoothstep(.01, -.01, box(lp - vec2(0., .15), vec2(.14, .03), .01));
    vec3 res = sky;
    if (lampBody > .5) res = mix(vec3(1.15, .68, .18), vec3(.08, .06, .05), smoothstep(.065, .098, abs(lp.x)));
    if (lampCap > .5 || chain > .5) res = vec3(.08, .06, .05);
    return res;
  }

  // Rich terracotta roof tiles along wall tops
  if (q.y > wallH - .02) {
    float tile = .5 + .5 * sin(q.x * 26.);
    return mix(vec3(.34, .09, .04), vec3(.56, .17, .08), tile);
  }

  // Warm sunlit Mediterranean ochre/terracotta courtyard wall
  float tex = fbm(q * 3.2 + 4.);
  vec3 wallCol = mix(vec3(.50, .33, .21), vec3(.66, .47, .31), tex);
  // Pale limestone arch voussoir ring around the opening
  float archDist = abs(length(archP) - 1.14);
  float archRing = smoothstep(.13, .10, archDist) * step(1.03, q.y);
  float pillarBand = smoothstep(.13, .10, abs(abs(q.x) - 1.14)) * step(q.y, 1.05);
  float trim = max(archRing, pillarBand);
  wallCol = mix(wallCol, vec3(.68, .58, .45) * (.86 + .20 * hash(floor(q * 6.))), trim);
  // Warm sunlight gradient on wall
  wallCol *= mix(.74, 1.08, smoothstep(-3.5, 3.5, q.x));
  // Shadow line right under the roof eaves
  wallCol *= mix(.58, 1., smoothstep(wallH - .02, wallH - .22, q.y));
  return wallCol;
}

// Staggered cobblestone pattern: returns vec2(stoneHeight, stoneId)
vec2 cobble(vec2 xz) {
  vec2 s = xz * vec2(2.6, 3.4);
  float row = floor(s.y);
  s.x += mod(row, 2.) * .5 + (hash(vec2(row, 1.7)) - .5) * .25;
  vec2 id = floor(s);
  vec2 f = fract(s) - .5;
  float rnd = hash(id);
  vec2 w = f + (vec2(noise(xz * 9. + 3.), noise(xz * 9. + 19.)) - .5) * .09;
  float edge = box(w, vec2(.43, .41), .14);
  float h = smoothstep(.04, -.09, edge);
  float dome = max(0., 1. - dot(f * 1.35, f * 1.35)) * .35;
  return vec2(h * (.68 + .25 * rnd + dome), rnd);
}

// Uneven courtyard ground height: low hollows dip below 0.0 (water level)
float terrainHeight(vec2 xz) {
  vec2 warp = (vec2(fbm(xz * .68 + 2.1), fbm(xz * .68 + 8.4)) - .5) * .78;
  vec2 w = xz + warp;
  // Four generous organic hollows positioned to mirror sky, clouds, and the archway
  float d1 = length((w - vec2(-.55, .95)) * vec2(.68, 1.05));
  float d2 = length((w - vec2(1.15, .15)) * vec2(.78, .92));
  float d3 = length((w - vec2(-.18, -2.25)) * vec2(.66, .95));
  float d4 = length((w - vec2(-1.85, -.65)) * vec2(.95, 1.15));
  float hollows =
    .165 * smoothstep(1.38, .12, d1) +
    .158 * smoothstep(1.26, .12, d2) +
    .155 * smoothstep(1.28, .14, d3) +
    .130 * smoothstep(.95, .10, d4);
  float base = .088 + (fbm(xz * .45 + 3.2) - .5) * .065 - hollows;
  return base;
}

float groundHeight(vec2 xz) {
  float t = terrainHeight(xz);
  vec2 cb = cobble(xz);
  return t + (cb.x - .5) * .034;
}

vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.48, 4.15);
  vec3 way = ray(p, from, vec3(0., .28, -3.2), 1.95);

  if (way.y >= -.008) return sceneAbove(from, way);
  float tGround = from.y / -way.y;
  vec3 at = from + way * tGround;
  if (at.z < -5.6) return sceneAbove(from, way);

  // Evaluate ground height & cobblestone relief
  float h = groundHeight(at.xz);
  vec2 cb = cobble(at.xz);
  float grain = noise(at.xz * 28.) * .5 + noise(at.xz * 65.) * .5;

  // Finite-difference normal for uneven ground + cobblestones
  vec2 e = vec2(.024, 0.);
  float hx = groundHeight(at.xz + e.xy) - groundHeight(at.xz - e.xy);
  float hz = groundHeight(at.xz + e.yx) - groundHeight(at.xz - e.yx);
  vec3 nDry = normalize(vec3(-hx * 6.0, 1., -hz * 6.0));

  // Warm sunlit cobblestone & sandy mortar colors
  vec3 stoneA = vec3(.48, .38, .28);
  vec3 stoneB = vec3(.36, .30, .25);
  vec3 stoneC = vec3(.54, .40, .28);
  vec3 stoneCol = mix(mix(stoneA, stoneB, cb.y), stoneC, smoothstep(.45, .85, noise(at.xz * 1.6 + 5.)));
  vec3 mortarCol = vec3(.24, .19, .14);
  float stoneMask = smoothstep(.18, .45, cb.x);
  vec3 albedo = mix(mortarCol, stoneCol, stoneMask) * (.82 + .34 * grain);

  // Daylight sun + sky diffuse lighting on dry ground (completely matte)
  vec3 sunDir = normalize(vec3(.55, .62, -.56));
  float ndl = max(dot(nDry, sunDir), 0.);
  // Subtle ambient darkening in hollows and mortar seams so dips read even when dry
  float dipAO = mix(.78, 1.0, smoothstep(-.06, .07, h));
  float seamAO = mix(.66, 1.0, stoneMask);
  vec3 dryCol = albedo * (vec3(.20, .25, .34) * seamAO + vec3(1.12, .98, .82) * ndl * .96) * dipAO;

  // Distance softening toward the archway
  float distFade = smoothstep(14., 4., tGround);
  dryCol = mix(vec3(.40, .38, .36), dryCol, .38 + .62 * distFade);

  if (on < .5) return dryCol;

  // Water level sits strictly at y = 0.0 inside the low hollows
  float waterLevel = 0.0;
  float depth = waterLevel - h;
  float puddleMask = smoothstep(-.002, .004, depth);

  // Narrow damp capillary rim right around each puddle's edge (raised stones stay dry and matte)
  float dampRim = (1. - smoothstep(0., .024, -depth)) * (1. - puddleMask);
  vec3 col = mix(dryCol, dryCol * .46, dampRim);

  if (puddleMask > .001) {
    // Perfectly flat horizontal mirror surface with only microscopic calm variation
    vec3 nWater = normalize(vec3(
      (noise(at.xz * 8. + time * .2) - .5) * .003,
      1.,
      (noise(at.xz * 8. + 17. - time * .15) - .5) * .003
    ));
    vec3 reflRay = reflect(way, nWater);
    vec3 reflCol = sceneAbove(vec3(at.x, 0., at.z), reflRay);

    // Darkened submerged stone faintly visible at ultra-shallow puddle edges
    vec3 submerged = dryCol * .32 * exp(-max(depth, 0.) * 11.);
    float fresnel = .10 + .90 * pow(1. - max(-way.y, 0.), 3.2);
    float reflStrength = mix(.64, .97, fresnel) * smoothstep(0., .012, max(depth, 0.));
    vec3 waterCol = mix(submerged, reflCol * .96, reflStrength);

    // Subtle crisp meniscus highlight right where water meets dry stone
    float rimGlint = smoothstep(.010, .002, abs(depth - .003)) * .16;
    waterCol += vec3(.85, .90, .98) * rimGlint;

    col = mix(col, waterCol, puddleMask);
  }

  return col;
}
`,
  },
});
