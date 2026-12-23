import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Fireflies',
  summary: 'Warm glowing lights drifting at dusk',
  meaning:
    'Small yellow-green points of light drift lazily along curved paths through shadowy evening foliage, pulsing gently on and off out of sync. They bring calm, magical life to twilight forests, meadows and marshes.',
  ask: 'Add fireflies: drift 25 to 35 warm yellow-green glowing points along slow curved paths at varied depths, pulsing softly out of sync over 2 to 4 seconds, never bursting outward or blinking together.',
  right: [
    'Each warm yellow-green light drifts lazily and pulses on its own rhythm',
    'Near lights show soft halos and cast faint warm glow onto nearby reeds',
  ],
  wrong: [
    'Tiny specks only lit inside a sunbeam (that is dust haze)',
    'Fast pieces bursting outward from an impact (that is particles)',
    'All lights blinking on and off in unison',
  ],
  searches:
    'lightning bugs glowbugs ambient meadow twilight magical forest floating lights spores wisps bioluminescent dusk marsh evening fairies',
  confusedWith: ['dust-haze', 'particles'],
  order: 98,
  picture: {
    kind: 'painted',
    still: 1.8,
    glsl: /* glsl */ `
float pineLine(float x, float scale, float seed) {
  float sx = x * scale;
  float id = floor(sx);
  float fx = fract(sx) - .5;
  float h = .16 + .24 * hash(vec2(id, seed));
  float w = .38 + .22 * hash(vec2(id + 7.3, seed));
  float t = clamp(1. - abs(fx) / w, 0., 1.);
  float tiers = t * (.78 + .22 * sin(t * 16. + id * 3.1));
  return h * tiers;
}

float reedField(vec2 p, float count, float baseH, float swayAmp, float seed) {
  float m = 0.;
  float sx = p.x * count;
  float cid = floor(sx);
  for (int k = -1; k <= 1; k++) {
    float id = cid + float(k);
    float r1 = hash(vec2(id, seed));
    float r2 = hash(vec2(id + 13.7, seed + 2.1));
    float r3 = hash(vec2(id + 29.3, seed + 5.4));
    float bx = (id + .2 + .6 * r1) / count;
    float h = baseH * (.58 + .72 * r2);
    float yRel = p.y + 1.04;
    if (yRel < 0. || yRel > h + .04) continue;
    float u = clamp(yRel / h, 0., 1.);
    float lean = (r3 - .5) * .28 + swayAmp * sin(time * .7 + id * 1.9);
    float cx = bx + lean * u * u;
    float halfW = mix(.012, .0016, pow(u, .72)) * (.75 + .5 * r1);
    float tipFade = smoothstep(1.02, .94, u);
    float d = abs(p.x - cx) - halfW;
    m = max(m, smoothstep(.0045, -.0025, d) * tipFade);
  }
  return m;
}

float fernFrond(vec2 p, vec2 origin, float angle, float len, float curve) {
  vec2 q = turn(angle) * (p - origin);
  if (q.y < -.02 || q.y > len + .04) return 0.;
  float u = clamp(q.y / len, 0., 1.);
  q.x -= curve * u * u;
  float stem = smoothstep(.0055, .0015, abs(q.x)) * smoothstep(1., .9, u);
  float span = len * .22 * sin(pow(u, .7) * PI) * (1. - .22 * u);
  float ax = abs(q.x);
  // Delicate tapered pinnae along the stem
  float pinnaCoord = u * 16. - ax * 14.;
  float pinnaDist = abs(fract(pinnaCoord) - .5);
  float pinnaW = mix(.34, .08, clamp(ax / max(span, .001), 0., 1.));
  float leaflet = smoothstep(pinnaW + .08, pinnaW - .06, pinnaDist)
                * smoothstep(span + .005, span - .008, ax)
                * smoothstep(.04, .12, u) * smoothstep(1., .88, u);
  return max(stem, leaflet);
}

vec3 picture(vec2 p) {
  // Serene deep-emerald / teal twilight sky over a quiet forest clearing
  vec3 skyTop = vec3(.008, .025, .042);
  vec3 skyMid = vec3(.018, .062, .078);
  vec3 skyHoriz = vec3(.036, .108, .112);
  float skyT = smoothstep(-.28, .92, p.y);
  vec3 c = mix(skyHoriz, skyMid, smoothstep(0., .45, skyT));
  c = mix(c, skyTop, smoothstep(.38, 1., skyT));

  // Soft pale teal twilight glow centered in the clearing
  float clearGlow = exp(-length((p - vec2(.04, -.04)) * vec2(.65, 1.35)) * 1.45);
  c += vec3(.024, .062, .058) * clearGlow;

  // Far misty treeline
  float farH = -.10 + pineLine(p.x + .25, 4.8, 1.3) + .05 * sin(p.x * 1.5);
  float farGap = smoothstep(.18, .75, abs(p.x - .05));
  farH = mix(farH - .09, farH, farGap);
  float farMask = smoothstep(farH + .018, farH - .01, p.y);
  vec3 farCol = mix(vec3(.016, .052, .058), vec3(.024, .068, .072), smoothstep(-.35, .15, p.y));
  c = mix(c, farCol, farMask * .88);

  // Low twilight mist drifting above the meadow
  float mistNoise = fbm(vec2(p.x * 2.1 + time * .018, p.y * 4.5 + 1.3));
  float mistBand = exp(-pow((p.y + .26) * 3.6, 2.)) * (.45 + .55 * mistNoise);
  c = mix(c, vec3(.042, .112, .106), mistBand * .48);

  // Midground pine ridge silhouette
  float midH = -.24 + pineLine(p.x - .4, 3.4, 5.7) * 1.15;
  midH -= .14 * exp(-pow((p.x - .04) * 1.75, 2.));
  float midMask = smoothstep(midH + .012, midH - .008, p.y);
  c = mix(c, vec3(.011, .036, .039), midMask);

  // Framing forest tree trunks on left and right edges
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float side = i < 2 ? -1. : 1.;
    float idx = mod(fi, 2.);
    float tx = side * (.92 + idx * .34);
    float tw = .052 + .035 * idx;
    float curve = side * .035 * (p.y + .3) * (p.y + .3);
    float trunk = smoothstep(tw + .008, tw - .006, abs(p.x - tx - curve));
    c = mix(c, vec3(.007, .021, .024), trunk * .94);
  }

  // Soft overhanging dusk canopy at top corners
  float canopyH = .84 - .36 * smoothstep(.28, 1.35, abs(p.x - .04)) + .08 * fbm(p * 4.2 + 2.1);
  float canopy = smoothstep(canopyH - .10, canopyH + .07, p.y);
  c = mix(c, vec3(.006, .020, .022), canopy * .92);

  // Shadowy twilight meadow ground
  float hill = -.44 + .035 * noise(vec2(p.x * 2.4 + 1.5, 2.2)) + .02 * sin(p.x * 2.0);
  if (p.y < hill) {
    float d = clamp((hill - p.y) / .56, 0., 1.);
    float tex = .82 + .32 * fbm(p * vec2(7., 14.));
    vec3 meadow = mix(vec3(.015, .048, .038), vec3(.006, .020, .018), smoothstep(0., .8, d)) * tex;
    c = meadow;
  }

  // Midground reeds and tall meadow grass
  float midReeds = reedField(p + vec2(.12, -.16), 24., .48, .018, 11.4);
  c = mix(c, vec3(.009, .032, .027), midReeds * .88);

  // Foreground dark reed & grass silhouettes + corner fern fronds
  float nearReeds = reedField(p, 15., .64, .026, 23.8);
  float fernL = fernFrond(p, vec2(-1.18, -1.02), -.48, .72, .12);
  float fernL2 = fernFrond(p, vec2(-.94, -1.04), -.22, .52, -.08);
  float fernR = fernFrond(p, vec2(1.18, -1.02), .50, .74, -.12);
  float fernR2 = fernFrond(p, vec2(.90, -1.04), .24, .50, .08);
  float fgFoliage = clamp(max(nearReeds, max(max(fernL, fernL2), max(fernR, fernR2))), 0., 1.);
  c = mix(c, vec3(.004, .014, .013), fgFoliage * .96);

  if (on < .5) return c;

  // 32 warm chartreuse-gold fireflies across far, mid and near depth layers
  vec3 glowAdd = vec3(0.);
  vec3 foliageBounce = vec3(0.);

  for (int i = 0; i < 32; i++) {
    float fi = float(i);
    float r1 = hash(vec2(fi, 1.17));
    float r2 = hash(vec2(fi, 4.83));
    float r3 = hash(vec2(fi, 9.41));
    float r4 = hash(vec2(fi, 15.27));
    float r5 = hash(vec2(fi, 23.91));

    // Depth: 0..11 far, 12..24 mid, 25..31 foreground bokeh
    float depth = i < 12 ? .18 + .20 * r5
                : i < 25 ? .52 + .26 * r5
                : .86 + .14 * r5;

    // Distribute organically across the clearing and over the reeds
    float baseX = (r1 * 2. - 1.) * mix(.96, 1.18, depth);
    float baseY = mix(-.42, .44, r2) - (1. - depth) * .04;
    if (i >= 25) baseY = mix(-.60, .48, r2);

    // Lazy wandering curved path (Lissajous-like drift from time alone)
    float w1 = .36 + .32 * r3;
    float w2 = .28 + .26 * r4;
    float amp = mix(.055, .12, depth);
    vec2 pos = vec2(
      baseX + amp * sin(time * w1 + r4 * 6.283) + amp * .45 * cos(time * w2 * .7 + r1 * 6.283),
      baseY + amp * .68 * sin(time * w2 + r3 * 6.283 + 1.2) + amp * .3 * sin(time * w1 * 1.3 + r2 * 6.283)
    );

    // Gentle asynchronous bioluminescent pulse (2 to 4 second cycle)
    float pulseFreq = 1.55 + 1.45 * r3;
    float pulseWave = .5 + .5 * sin(time * pulseFreq + r5 * 6.283 + r1 * 3.1);
    float pulse = .22 + .78 * pow(pulseWave, 1.45);

    // Warm chartreuse (#d8ff5c) to soft gold (#ffef7a) in linear space
    vec3 haloCol = mix(vec3(.52, .96, .06), vec3(.98, .82, .10), r4);
    vec3 coreCol = mix(vec3(1.65, 2.15, .65), vec3(2.25, 1.98, .72), r4);

    float d = length(p - pos);
    float coreR = mix(.0065, .022, depth * depth);
    float haloR = mix(.032, .12, depth);

    // Foreground fireflies have softer bokeh-like discs; distant ones are crisp pinpoints
    float core = depth > .82
      ? smoothstep(coreR * 1.45, coreR * .35, d) * .90
      : smoothstep(coreR * 1.3, coreR * .15, d);

    float innerHalo = exp(-d / (haloR * .38));
    float outerHalo = exp(-d / haloR) * .42;

    float fade = pulse * mix(.72, 1.15, depth);
    // Far fireflies sit behind foreground reeds; mid/near ones drift in front
    float occ = depth < .45 ? (1. - fgFoliage * .85) * (1. - midReeds * .45)
              : depth < .82 ? (1. - fgFoliage * .30)
              : 1.;

    glowAdd += (coreCol * core * 1.3 + haloCol * (innerHalo * .70 + outerHalo * .48)) * fade * occ;

    // Subtle warm local light cast onto only the closest foreground reeds and fern blades
    if (depth > .52) {
      float local = exp(-d / (.085 + .045 * depth)) * pulse * depth;
      foliageBounce += haloCol * local * .24;
    }
  }

  // Apply warm bioluminescent bounce on nearby foliage silhouettes
  c += foliageBounce * (fgFoliage * .85 + midReeds * .35);
  c += glowAdd;

  return c;
}
`,
  },
});
