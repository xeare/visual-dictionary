import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Speed lines',
  summary: 'Sharp streaks radiate from screen edges',
  meaning:
    'Sharp, tapered streaks shoot inward from the edges of the screen to sell sudden speed or intense focus. Unlike blur, the subject in the middle stays completely crisp and readable.',
  ask: 'Add radial speed lines around the screen edges during boosts or dashes: sharp tapered streaks of uneven length leaving the center 55 percent clear, without blurring the subject or darkening corners.',
  right: [
    'Sharp, tapered streaks of uneven length pointing inward from every edge',
    'A clear center zone where the subject stays completely crisp',
  ],
  wrong: [
    'Smearing the moving subject itself (that is motion blur)',
    'Darkening the corners smoothly instead of drawing sharp streaks (that is vignette)',
    'Evenly spaced identical wedges that look like a flat sunburst',
  ],
  searches:
    'anime manga comic action lines focus lines radial streaks rush boost nitro turbo sprint dash racing velocity fast wind zoom needles sonic concentration',
  confusedWith: ['motion-blur', 'trail', 'impact-frame', 'vignette', 'radial-blur', 'flurry'],
  order: 17,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x123c78, 0x3b84c4],
      ground: 0.86,
      sun: 3.4,
      ambient: 0.9,
      hide: ['nearTree', 'stump'],
    },
    camera: { from: [0.68, 1.44, 6.75], at: [0.14, 0.95, 0.08], height: 2.52, width: 3.12 },
    look: {
      effect: {
        glsl: /* glsl */ `
const float PI = 3.14159265;
const float TAU = 6.2831853;

float needleLayer(
  float ang,
  float rIso,
  float rEllip,
  float edgeEllip,
  float sectors,
  float seed,
  float minStart,
  float maxStart,
  float minWidth,
  float maxWidth,
  float density,
  float taperExp
) {
  float normA = (ang + PI) / TAU;
  float baseCell = floor(normA * sectors);
  float aa = 1.2 * texel.y;
  float best = 0.;

  for (int offset = -1; offset <= 1; offset++) {
    float cell = mod(baseCell + float(offset) + sectors, sectors);
    float rndExist = hash(vec2(cell, seed + 1.3));
    if (rndExist > density) continue;

    float rndJitter = hash(vec2(cell, seed + 7.1)) - .5;
    float rndLen = hash(vec2(cell, seed + 19.7));
    float rndThick = hash(vec2(cell, seed + 31.3));
    float rndPulse = hash(vec2(cell, seed + 47.9));
    float rndBright = hash(vec2(cell, seed + 61.1));

    // Ray angle at this needle's centerline, wrapped cleanly across -PI..PI.
    float rayNorm = (cell + .5 + rndJitter * .72) / sectors;
    float rayAng = rayNorm * TAU - PI;
    float dAng = ang - rayAng;
    dAng -= TAU * floor((dAng + PI) / TAU);
    float arcDist = abs(dAng) * rIso;

    // Fast electric length flutter when playing.
    float flutter = sin(time * (10. + rndPulse * 6.) + rndPulse * TAU) * .04;
    // Scale start slightly toward corners so the central focal oval stays clean and balanced.
    float reach = mix(minStart, maxStart, pow(rndLen, .82)) * mix(.94, 1.08, clamp((edgeEllip - 1.) * 2.2, 0., 1.)) + flutter;
    if (rEllip <= reach) continue;

    float span = max(edgeEllip - reach, .18);
    float progress = clamp((rEllip - reach) / span, 0., 1.);
    float maxHalfW = mix(minWidth, maxWidth, rndThick * rndThick);
    float halfW = maxHalfW * pow(progress, taperExp);

    float across = smoothstep(halfW + aa, max(0., halfW - aa), arcDist);
    float tipIn = smoothstep(reach, reach + .085, rEllip);
    float strength = across * tipIn * mix(.74, 1., rndBright) * mix(.55, 1., progress);
    best = max(best, strength);
  }
  return best;
}

vec3 effect(vec2 uv) {
  vec3 base = scene(uv);
  vec2 center = vec2(.49, .51);
  vec2 d = (uv - center) * 2.;
  float rEllip = length(d);
  // Distance in elliptical coords from center to the screen rectangle along this ray.
  vec2 absD = max(abs(d), vec2(1e-4));
  float edgeEllip = rEllip / max(absD.x, absD.y);

  vec2 q = vec2((uv.x - center.x) * aspect, uv.y - center.y);
  float rIso = length(q);
  float ang = atan(q.y, q.x);

  // Layer 1: Bold razor-tapered white anime speed needles from every edge.
  float primary = needleLayer(ang, rIso, rEllip, edgeEllip, 46., 3., .63, .90, .0055, .016, .70, 1.45);
  // Layer 2: Dense fine white-cyan needles filling the velocity rhythm.
  float fine = needleLayer(ang, rIso, rEllip, edgeEllip, 114., 23., .67, .96, .0018, .0062, .72, 1.35);
  // Layer 3: High-energy electric-cyan accent streaks pulsing outward in time.
  float accent = needleLayer(ang, rIso, rEllip, edgeEllip, 64., 57., .58, .88, .0025, .0085, .48, 1.55);
  float pulse = .72 + .28 * sin(rEllip * 14. - time * 15. + ang * 2.);

  vec3 cyanStreak = vec3(.42, .96, 1.25);
  vec3 paleCyan = vec3(.80, .98, 1.18);
  vec3 whiteCore = vec3(1.22, 1.24, 1.26);

  vec3 col = base;
  col = mix(col, cyanStreak, clamp(accent * pulse * .78, 0., .85));
  col = mix(col, paleCyan, clamp(fine * .92, 0., 1.));
  col = mix(col, whiteCore, clamp(primary * .98, 0., 1.));

  return screen(col);
}
`,
      },
    },
  },
});
