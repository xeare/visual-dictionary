import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Mosaic',
  summary: 'Small stone tiles with pale grout',
  meaning:
    'The picture is laid from thousands of small, slightly uneven stone or glass tiles with pale cement showing between them. The tiles run in rows that curve around the subject, like a Roman floor.',
  ask: 'Use a mosaic style: small hand-cut square tiles, one color each, laid in rows that curve around the subject, slightly uneven, with thin pale grout between. No straight pixel grid, no black lines.',
  right: [
    'Pale grout visible around every tile',
    'Rows of tiles that curve around the subject',
    'Small differences in color and tilt from tile to tile',
  ],
  wrong: [
    'A perfect square grid with no gaps (that is pixel art)',
    'Large panes with thick dark lines (that is stained glass)',
    'Tiles that change color in the middle',
  ],
  searches:
    'tiles roman byzantine tessera tesserae ravenna gaudi bathroom floor ancient stone pieces grout tiled wall ceramic squares pompeii',
  confusedWith: ['stained-glass', 'pixel-art', 'pointillism', 'terrazzo', 'voronoi-cells'],
  order: 75.5,
  picture: {
    kind: 'scene',
    still: 0.5,
    camera: { from: [3.7, 1.7, 5.6], at: [0.0, 1.22, 0], height: 1.5, width: 1.75 },
    setting: { sky: [0x1d6fa8, 0xe9d9a8], sun: 2.6, ambient: 1.7, sunFrom: [3.4, 4, 6.5] },
    look: {
      outline: 0.036,
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  // Rows are rings around the fighter's head
  vec2 heart = vec2(.45 * aspect, .66), p = even(uv) - heart;
  p += (vec2(noise(p * 4.), noise(p * 4. + 30.)) - .5) * .035;
  const float size = .0165;
  float out_ = length(p) / size, row = floor(out_);
  float count = max(1., floor(2. * PI_ * (row + .5)));
  float around = (atan(p.y, p.x) / (2. * PI_) + .5) * count + hash(vec2(row, 5.));
  float spot = floor(around);
  vec2 cell = vec2(around - spot, out_ - row) - .5, id = vec2(row, spot);
  float angle = ((spot + .5 - hash(vec2(row, 5.))) / count - .5) * 2. * PI_;
  vec2 mid = heart + vec2(cos(angle), sin(angle)) * (row + .5) * size;
  vec3 c = screen(scene(clamp(mid / vec2(aspect, 1.), .002, .998)));
  float gray = dot(c, vec3(.3, .59, .11));
  // Only so many kinds of stone
  c = mix(vec3(gray), c, 1.35);
  c = floor(c * 7. + .5) / 7.;
  c *= .88 + .24 * hash(id + 3.);
  c += (vec3(hash(id), hash(id + 11.), hash(id + 23.)) - .5) * .045;
  // Each tile is cut and set a little crooked
  float lean = (hash(id + 7.) - .5) * .28;
  cell = mat2(cos(lean), -sin(lean), sin(lean), cos(lean)) * cell;
  vec2 half_ = vec2(.4, .4) - .07 * vec2(hash(id + 31.), hash(id + 47.));
  vec2 q = abs(cell) - half_;
  float d = max(q.x, q.y);
  vec2 slope = vec2(hash(id + 61.), hash(id + 71.)) - .5;
  c *= 1. + .5 * dot(slope, cell) + .16 * step(.8, hash(id + 83.));
  c += .1 * smoothstep(-.12, -.03, d) * sign(cell.y + cell.x * .5);
  vec3 grout = vec3(.77, .72, .62) * (.85 + .25 * noise(even(uv) * 160.));
  grout *= mix(.62, 1., smoothstep(0., .12, d));
  return mix(c, grout, smoothstep(-.03, .03, d));
}`.replaceAll('PI_', '3.14159265'),
      },
    },
  },
});
