import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Impasto',
  summary: 'Thick paint ridges catching light',
  meaning:
    'Paint is laid on so thickly with a brush or palette knife that the raised ridges stand off the canvas. Side lighting catches glossy highlights along every thick stroke and casts tiny shadows beside them.',
  ask: 'Use an impasto oil-painting style: build forms from thick directional brush and palette-knife strokes with raised 3D paint ridges, glossy highlights, and relief micro-shadows, not flat smooth brushwork or soft blur.',
  right: [
    'Raised paint ridges and bristle grooves with visible thickness',
    'Glossy highlights on one side of each stroke and tiny shadows on the other',
    'Bold directional oil strokes across both subject and background',
  ],
  wrong: [
    'Flat soft brushed patches with no raised paint height (that is painterly)',
    'Matte painted 3D surfaces without glossy canvas ridges (that is hand-painted 3D)',
    'Small surface bumps on one object instead of thick paint over the whole picture (that is a normal map)',
  ],
  searches:
    'oil painting thick paint van gogh brushstrokes palette knife textured canvas disco elysium heavy ridges glossy acrylic sculpted relief chunky dabs',
  confusedWith: ['painterly', 'hand-painted-3d', 'normal-map', 'gouache'],
  order: 67,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x17549a, 0xf5c456],
      fog: [24, 65],
      sunFrom: [4.8, 4.2, 3.8],
      sunColor: 0xffe4ad,
      sun: 3.6,
      ambientColor: 0x5f94bc,
      ambient: 0.95,
      ground: 0.95,
    },
    camera: { from: [2.3, 1.0, 6.9], at: [-0.3, 1.42, 0], height: 2.75, width: 3.45 },
    look: {
      effect: {
        glsl: /* glsl */ `
float gray(vec2 uv) { return dot(screen(scene(uv)), vec3(.3, .59, .11)); }
vec2 slope(vec2 uv, float reach) {
  vec2 x = vec2(reach / aspect, 0.), y = vec2(0., reach);
  return vec2(gray(uv + x) - gray(uv - x), gray(uv + y) - gray(uv - y));
}
// How thick the paint is across one stroke: heaped along the sides and where the brush lifts off,
// with the furrows of its bristles in between
float heap(vec2 q, float seed) {
  float v = q.y / .5, u = q.x / 1.1;
  float h = smoothstep(1., .45, abs(v)) * smoothstep(1., .7, abs(u));
  h *= .7 + .35 * exp(-pow((abs(v) - .6) / .25, 2.)) + .5 * exp(-pow((u - .62) / .2, 2.));
  return h * (1. + .15 * (noise(vec2(q.y * 12. + seed * 50., q.x * 1.1 + seed * 9.)) - .5));
}
// 1 at the rim of a stroke. Bristles leave the ends ragged.
float rim(vec2 q, float seed) {
  float hair = noise(vec2(q.y * 13. + seed * 50., seed * 9.));
  return pow(pow(abs(q.x) / 1.1 + .25 * hair, 3.) + pow(abs(q.y) / .5, 3.), .333);
}
vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  vec3 here = screen(scene(uv)), paint = here;
  vec2 q = vec2(0.), along = vec2(1., 0.);
  float seed = 0.;
  const vec2 light = vec2(-.7, .71);
  for (int coat = 0; coat < 8; coat++) {
    float k = float(coat);
    float many = coat < 3 ? 13. : coat < 6 ? 21. : 36.;
    float needed = coat < 3 ? 0. : coat < 6 ? .05 : .12;
    vec2 shift = k * vec2(5.31, 2.17), g = p * many + shift, home = floor(g);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 id = home + vec2(i, j);
      vec2 mid = id + .5 + (vec2(hash(id + k), hash(id + k + 37.)) - .5) * .5;
      vec2 d = g - mid;
      if (dot(d, d) > 1.5) continue;
      vec2 at = clamp((mid - shift) / many / vec2(aspect, 1.), .003, .997);
      vec2 rise = slope(at, .3 / many);
      float steep = length(rise);
      if (steep < needed) continue;
      float swirl = .3 + 2.6 * (noise(at * vec2(2.2, 2.6) + 1.7) - .5) + .5 * sin(at.x * 7. + at.y * 4.);
      vec2 way = steep > .06 ? vec2(-rise.y, rise.x) / steep : vec2(cos(swirl), sin(swirl));
      vec2 r = vec2(dot(d, way), dot(d, vec2(-way.y, way.x)));
      vec3 c = screen(scene(at));
      if (coat > 2 && length(c - here) > .3) continue;
      float mine = hash(id + 71. + k);
      float edge = rim(r, mine);
      // A thick stroke throws a shadow on the paint beside it
      vec2 low = d + light * .13;
      float under = rim(vec2(dot(low, way), dot(low, vec2(-way.y, way.x))), mine);
      paint *= 1. - .3 * smoothstep(1.05, .8, under) * step(1., edge);
      if (edge > 1.) continue;
      c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.4);
      c *= .93 + .15 * mine;
      c += (vec3(hash(id + 5.), hash(id + 6.), hash(id + 8.)) - .5) * .07;
      // Two colors not quite mixed on the knife
      c *= .93 + .14 * noise(vec2(r.y * 7. + mine * 30., r.x * .5));
      paint = clamp(c, 0., 1.);
      q = r; along = way; seed = mine;
    }
  }
  // Light the top stroke from its own thickness
  const float e = .035;
  float flat_ = heap(q, seed);
  vec2 tilt = vec2(heap(q + vec2(e, 0.), seed) - flat_, heap(q + vec2(0., e), seed) - flat_) / e;
  tilt = along * tilt.x + vec2(-along.y, along.x) * tilt.y;
  float lit = -dot(tilt, light) * .15;
  paint *= 1. + clamp(lit, -.45, .4);
  paint += vec3(1., .97, .88) * .3 * smoothstep(.2, .7, lit);
  return clamp(paint, 0., 1.);
}`,
      },
    },
  },
});
