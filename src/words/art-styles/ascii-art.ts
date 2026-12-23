import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'ASCII art',
  summary: 'Pictures drawn from text characters',
  meaning:
    'The whole image is built from a fixed grid of typed letters and symbols like periods, plus signs and hashes. Denser characters stand in for brighter tones, turning a scene into classic terminal text.',
  ask: 'Render it as ASCII art: replace the frame with a uniform monospace grid of 50 to 80 text columns using denser characters (.:-=+*#@) for brighter tones, not solid blocks or smooth shading.',
  right: [
    'Every cell holds one readable monospace character',
    'Character density tracks brightness cleanly from empty space to dense symbols',
    'Shapes stay recognizable across the fixed text grid',
  ],
  wrong: [
    'Solid colored squares instead of text glyphs (that is pixel art)',
    'Plain speckled dots with no character shapes (that is dithering or 1-bit)',
    'Characters too tiny or blurry to read as symbols',
  ],
  searches:
    'terminal console text characters symbols letters monospace typewritten roguelike dwarf fortress stone story hacker matrix ansi green phosphor crt command line',
  confusedWith: ['pixel-art', '1-bit', 'dithering'],
  order: 100,
  picture: {
    kind: 'scene',
    still: 0.5,
    camera: { from: [1.1, 1.92, 6.2], at: [0.08, 1.12, 0], height: 1.66, width: 1.92 },
    setting: {
      sky: [0x040b08, 0x0b1913],
      fog: [4.8, 13.5],
      ground: 0.2,
      ambient: 0.95,
      ambientColor: 0xd4efe0,
      sun: 4.1,
      sunFrom: [3.2, 5.2, 5.6],
      sunColor: 0xfff3dc,
      backlight: 0.42,
    },
    look: {
      effect: {
        glsl: /* glsl */ `
// 5x7 monospace bitmap glyphs packed into two 20-bit/15-bit floats (rows 0..3 in .x, 4..6 in .y).
// Ramp from darkest to brightest: space  .  :  -  =  +  *  $  #  @
vec2 glyphBits(int idx) {
  if (idx <= 0) return vec2(0., 0.);
  if (idx == 1) return vec2(128., 0.);
  if (idx == 2) return vec2(4096., 128.);
  if (idx == 3) return vec2(458752., 0.);
  if (idx == 4) return vec2(14336., 14.);
  if (idx == 5) return vec2(1020032., 132.);
  if (idx == 6) return vec2(480384., 149.);
  if (idx == 7) return vec2(464836., 4596.);
  if (idx == 8) return vec2(359754., 10591.);
  return vec2(712207., 14903.);
}

float powRow(float r) {
  return r < .5 ? 1. : r < 1.5 ? 32. : r < 2.5 ? 1024. : 32768.;
}

float powCol(float c) {
  return c < .5 ? 16. : c < 1.5 ? 8. : c < 2.5 ? 4. : c < 3.5 ? 2. : 1.;
}

float sampleGlyph(int idx, vec2 local) {
  // 6x9 subgrid per cell gives square glyph dots with clean margins between characters.
  float gx = floor(local.x * 6. - .5);
  float gy = floor(local.y * 9. - 1.);
  if (gx < 0. || gx > 4. || gy < 0. || gy > 6.) return 0.;
  vec2 packed = glyphBits(idx);
  float word = gy < 3.5 ? packed.x : packed.y;
  float r = gy < 3.5 ? gy : gy - 4.;
  float rowBits = mod(floor(word / powRow(r)), 32.);
  return mod(floor(rowBits / powCol(gx)), 2.);
}

vec3 effect(vec2 uv) {
  float rows = 27.;
  float cols = floor(rows * aspect / (6. / 9.) + .5);
  vec2 grid = vec2(cols, rows);
  vec2 cell = floor(uv * grid);
  vec2 local = fract(uv * grid);
  vec2 stepUv = 1. / grid;
  vec2 center = (cell + .5) * stepUv;

  // Average four taps across the cell so thin features like the sword and eyes stay steady.
  vec3 c =
    (screen(scene(center + vec2(-.25, -.25) * stepUv)) +
      screen(scene(center + vec2(.25, -.25) * stepUv)) +
      screen(scene(center + vec2(-.25, .25) * stepUv)) +
      screen(scene(center + vec2(.25, .25) * stepUv))) *
    .25;

  float light = dot(c, vec3(.299, .587, .114));
  float tone = pow(clamp((light - .05) / .78, 0., 1.), .88);
  int idx = int(clamp(floor(tone * 10.), 0., 9.));

  float lit = sampleGlyph(idx, local);
  vec3 bg = vec3(.018, .04, .026);
  vec3 dimGreen = vec3(.14, .50, .27);
  vec3 brightGreen = vec3(.34, .98, .54);
  vec3 peakGreen = vec3(.75, 1., .82);
  float level = float(idx) / 9.;
  vec3 ink = mix(dimGreen, brightGreen, smoothstep(.1, .72, level));
  ink = mix(ink, peakGreen, smoothstep(.76, 1., level));
  return mix(bg, ink, lit);
}
`,
      },
    },
  },
});
