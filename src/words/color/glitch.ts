import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Glitch',
  summary: 'Torn horizontal slices and color splits',
  meaning:
    'Intentional digital corruption that tears the picture into shifted horizontal strips, misaligned blocks, split color channels, and brief bursts of static. It is used for hacking, sci-fi damage, or reality breaking down, while untouched rows stay sharp.',
  ask: 'Add a digital glitch effect: burst 4 to 6 shifted horizontal slices, RGB color splits, displaced rectangular blocks, and static bands, leaving untouched rows sharp instead of blurring or tinting the whole frame.',
  right: [
    'Jagged horizontal slices shifting parts of the image sideways',
    'Sharp RGB color ghosts and displaced rectangular blocks along torn bands',
    'Untouched rows between glitches stay crisp and readable',
  ],
  wrong: [
    'Smooth rainbow fringes only at screen corners (that is chromatic aberration)',
    'Even dark horizontal lines across the whole frame (that is scanlines)',
    'Uniform blur or color wash hiding the whole picture',
    'Flashing faster than 3 times a second, which can trigger seizures',
  ],
  searches:
    'corrupt corrupted data tear tearing static signal broken cyber cyberpunk hack hacking vhs artifact error distortion datamosh rgb split malfunction',
  confusedWith: [
    'chromatic-aberration',
    'scanlines',
    'cubism',
    'vaporwave',
    'anaglyph-3d',
    'compression-artifacts',
    'screen-tearing',
  ],
  order: 57,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x241d42, 0x8274b0],
      ambient: 0.9,
      sun: 2.8,
      sunFrom: [4.2, 4.0, 3.6],
      ground: 0.85,
    },
    look: {
      effect: {
        glsl: /* glsl */ `
float band(float y, float y0, float h) {
  return step(y0, y) * step(y, y0 + h);
}

float box(vec2 uv, vec2 p, vec2 s) {
  return step(p.x, uv.x) * step(uv.x, p.x + s.x) * step(p.y, uv.y) * step(uv.y, p.y + s.y);
}

vec3 effect(vec2 uv) {
  // Five digital steps a second: snappy, but under 3 full flashes. still = 0.5 lands on step 4 with full burst
  float t = floor(time * 5. + 2.);
  float cycle = mod(t, 12.);
  float burst = step(1.5, cycle);
  // Deterministic jitter per step (zeroed at still = 0.5 -> t = 4. for textbook framing)
  float anim = step(.5, abs(t - 4.));
  float j1 = (hash(vec2(t, 1.3)) - .5) * .08 * anim;
  float j2 = (hash(vec2(t, 2.7)) - .5) * .08 * anim;
  float j3 = (hash(vec2(t, 4.1)) - .5) * .08 * anim;
  float j4 = (hash(vec2(t, 5.9)) - .5) * .08 * anim;
  float j5 = (hash(vec2(t, 7.3)) - .5) * .08 * anim;

  // 5 bold horizontal shear slices with sharp rectangular edges
  float b1 = band(uv.y, .70 + j1, .052);
  float b2 = band(uv.y, .52 + j2, .058);
  float b3 = band(uv.y, .37 + j3, .036);
  float b4 = band(uv.y, .21 + j4, .050);
  float b5 = band(uv.y, .84 + j5, .032);

  float shift = 0.;
  shift += b1 *  .078;
  shift += b2 * -.096;
  shift += b3 *  .112;
  shift += b4 * -.068;
  shift += b5 * -.056;
  shift *= burst;

  float torn = clamp(b1 + b2 + b3 + b4 + b5, 0., 1.) * burst;

  // Displaced rectangular macroblocks
  float m1 = box(uv, vec2(.16 + j2, .61 + j1 * .5), vec2(.17, .055)) * burst;
  float m2 = box(uv, vec2(.62 - j3, .43 + j2 * .5), vec2(.21, .048)) * burst;
  float m3 = box(uv, vec2(.26 + j4, .11 + j3 * .4), vec2(.15, .042)) * burst;
  float inBlock = clamp(m1 + m2 + m3, 0., 1.);

  vec2 sampleUv = uv;
  sampleUv.x = clamp(uv.x + shift, .001, .999);
  if (m1 > .5) sampleUv = clamp(uv + vec2(.11, -.04), .001, .999);
  if (m2 > .5) sampleUv = clamp(uv + vec2(-.13, .05), .001, .999);
  if (m3 > .5) sampleUv = clamp(uv + vec2(.09, .08), .001, .999);

  // Horizontal RGB split ONLY on torn slices and corrupted blocks
  float splitAmt = (torn * (.013 + .14 * abs(shift)) + inBlock * .020);
  float r = scene(vec2(clamp(sampleUv.x + splitAmt, .001, .999), sampleUv.y)).r;
  float g = scene(sampleUv).g;
  float b = scene(vec2(clamp(sampleUv.x - splitAmt, .001, .999), sampleUv.y)).b;
  vec3 c = screen(vec3(r, g, b));

  // Vivid cyan & magenta digital tint on corrupted blocks
  if (m1 > .5) c = mix(c, vec3(c.b * .25, min(1., c.g * 1.15 + .22), min(1., c.r * 1.1 + .32)), .52);
  if (m2 > .5) c = mix(c, vec3(min(1., c.r * 1.2 + .32), c.g * .22, min(1., c.b * 1.15 + .28)), .52);
  if (m3 > .5) c = vec3(c.b, c.r, c.g);

  // Broken cyan/magenta tear seams (segmented, never full-width ruler lines)
  float seg1 = band(uv.y, .70 + j1, .0045) * step(.12, uv.x) * step(uv.x, .68);
  float seg2 = band(uv.y, .52 + j2 + .054, .0045) * step(.26, uv.x) * step(uv.x, .92);
  float seg3 = band(uv.y, .37 + j3, .004) * step(.04, uv.x) * step(uv.x, .58);
  float seg4 = band(uv.y, .21 + j4 + .046, .0045) * step(.30, uv.x) * step(uv.x, .82);
  c = mix(c, vec3(.12, .96, 1.), clamp(seg1 + seg4, 0., 1.) * burst * .78);
  c = mix(c, vec3(1., .16, .66), clamp(seg2 + seg3, 0., 1.) * burst * .72);

  // Thin crisp static-noise lines across a few corrupted rows
  float sLine1 = band(uv.y, .578 + j2, .009) * step(.18, uv.x) * step(uv.x, .86);
  float sLine2 = band(uv.y, .354 + j3, .008) * step(.08, uv.x) * step(uv.x, .74);
  float sLine3 = band(uv.y, .754 + j1, .007) * step(.32, uv.x) * step(uv.x, .95);
  float sMask = clamp(sLine1 + sLine2 + sLine3, 0., 1.) * burst;
  if (sMask > .5) {
    float px = hash(vec2(floor(uv.x * 130.), floor(uv.y * 240.) + t * 13.7));
    vec3 stat = mix(vec3(.08, .05, .14), mix(vec3(.1, .98, 1.), vec3(1., .18, .68), step(.62, px)), step(.38, px));
    stat = mix(stat, vec3(.98, .99, 1.), step(.82, px));
    c = mix(c, stat, .88);
  }

  return clamp(c, 0., 1.);
}
`,
      },
    },
    camera: { from: [1.4, 1.45, 5.5], at: [0.08, 1.32, 0], height: 1.95, width: 2.45 },
  },
});
