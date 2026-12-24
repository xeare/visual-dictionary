import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Stained glass',
  summary: 'Colored glass panes in dark lead',
  meaning:
    'The image breaks into irregular panes of luminous colored glass separated by thick dark lead lines. Light glows unevenly through each textured shard, like a sunlit cathedral window.',
  ask: 'Use a stained glass style: partition the frame into irregular jewel-toned panes with subtle internal sheen and thick dark lead borders, keeping silhouettes readable, not flat cartoon fills or a square grid.',
  right: [
    'Irregular panes of luminous, jewel-toned glass with subtle internal sheen',
    'Thick dark lead lines dividing the whole frame while keeping shapes readable',
  ],
  wrong: [
    'Smooth cartoon shading with no glass partitions (that is cel shading)',
    'Flat stepped color bands with no lead borders (that is posterization)',
    'Clear see-through glass without colored panes (that is transmission)',
  ],
  searches:
    'cathedral church window mosaic leaded glass came cames voronoi shards jewel tones backlit glass masquerade gris decorative gothic panes',
  confusedWith: ['cel-shading', 'posterization', 'transmission', 'art-nouveau', 'cubism', 'mosaic'],
  order: 75,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x0b329c, 0x2ec7db],
      fog: [28, 70],
      sunFrom: [4.8, 3.8, 4.5],
      sunColor: 0xfff0c8,
      sun: 3.15,
      ambientColor: 0x6ea8e6,
      ambient: 0.95,
      ground: 0.95,
    },
    look: {
      // Even light, so every shape is one color and can be cut from one sheet of glass
      sun: 0,
      ambientColor: 0x9a8460,
      ambient: 2.6,
      effect: {
        depth: true,
        glsl: /* glsl */ `
vec3 sheet(vec2 uv) {
  vec3 c = bright(uv);
  if (solid(uv) < .5) return screen(c);
  c /= vec3(.323, .231, .117) * 2.6 / 3.1416;
  return screen(c / max(1., max(c.r, max(c.g, c.b))));
}
vec2 corner(vec2 id) { return .12 + .76 * vec2(hash(id), hash(id + vec2(37.2, 17.9))); }
vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  vec3 c = sheet(uv);
  float here = 1. / distanceAt(uv), object = solid(uv);
  // Lead follows the outline of everything in the picture
  float shape = 0.;
  for (int ring = 1; ring <= 2; ring++) for (int i = 0; i < 8; i++) {
    float a = (float(i) + .5 * float(ring)) * .3927;
    vec2 o = vec2(cos(a) / aspect, sin(a)) * .0042 * float(ring), u = uv + o, v = uv - o;
    float both = step(.5, min(object, min(solid(u), solid(v))));
    float bump = abs(1. / distanceAt(u) + 1. / distanceAt(v) - 2. * here) / here;
    shape += max(max(abs(solid(u) - solid(v)), smoothstep(.03, .07, bump) * both), smoothstep(.16, .3, length(sheet(u) - sheet(v))) * both);
  }
  shape = smoothstep(.16, .42, shape / 16.);
  // Large areas are too big for one pane, so they are cut again; the fighter is not
  float fighter = object * smoothstep(8.3, 7.9, distanceAt(uv)) * step(.03, length(c - vec3(.525, .663, .361))) * step(.12, length(c - vec3(.851, .741, .525)));
  vec2 g = (p + (vec2(noise(p * 3.), noise(p * 3. + 19.)) - .5) * .05) * vec2(5.2, 6.4) + .3, home = floor(g);
  vec2 best = vec2(0.), id = home;
  float nearest = 9., border = 9.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 cell = home + vec2(i, j), r = cell + corner(cell) - g;
    if (dot(r, r) < nearest) { nearest = dot(r, r); best = r; id = cell; }
  }
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 cell = id + vec2(i, j), r = cell + corner(cell) - g;
    if (dot(best - r, best - r) > .0001) border = min(border, dot(.5 * (best + r), normalize(r - best)));
  }
  border = mix(border, 1., fighter);
  id = mix(id, floor(c.rg * 9.), fighter);
  float lead = max(shape, smoothstep(.05, .034, border));
  // Glass glows from behind: strong color, wavy, and a little different in every pane
  float light = dot(c, vec3(.3, .59, .11));
  c = clamp(mix(vec3(light), c, 1.75), .02, 1.);
  c *= .78 + .42 * hash(id + 7.);
  c *= mix(vec3(.88, 1., 1.14), vec3(1.14, 1., .86), hash(id + 41.));
  float waves = noise(p * vec2(13., 24.) + id * 3.) * .6 + noise(p * vec2(34., 60.)) * .4;
  c *= .8 + .42 * waves;
  // Daylight behind the window, brightest at the upper middle
  c *= .82 + .5 * smoothstep(.75, .05, length(p - vec2(.55 * aspect, .72)));
  c += .1 * smoothstep(.72, .95, waves) * (.4 + c);
  vec3 metal = vec3(.045, .043, .055) + .07 * smoothstep(.03, 0., border);
  return clamp(mix(c, metal, lead), 0., 1.);
}
`,
      },
    },
    camera: { from: [1.9, 1.35, 7.3], at: [-0.32, 1.5, 0], height: 2.85, width: 3.6 },
  },
});
