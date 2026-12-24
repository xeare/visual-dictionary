import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Painterly',
  summary: 'Brush strokes, soft detail',
  meaning:
    'Fine detail melts into patches of color with wobbly, brushed edges, as if someone painted the frame by hand.',
  ask: 'Make it painterly: merge fine detail into brushy patches of color with wandering edges, not a plain blur.',
  right: ['Patches of color', 'Edges that wander'],
  wrong: ['A plain blur', 'Crisp fine texture'],
  searches:
    'painting brush strokes oil watercolor watercolor soft artistic ghibli hand painted smudgy dreamy storybook',
  confusedWith: ['hand-painted-3d', 'pixel-art', 'ink-wash', 'gouache', 'pointillism'],
  order: 60,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x4f9fc4, 0xf9dfa6],
      sunFrom: [4.8, 4.2, 4.2],
      sunColor: 0xffe9bd,
      sun: 3.7,
      fog: [22, 60],
      ground: 0.72,
    },
    look: {
      effect: {
        glsl: /* glsl */ `
float gray(vec2 uv) { return dot(screen(scene(uv)), vec3(.3, .59, .11)); }
vec2 slope(vec2 uv, float reach) {
  vec2 x = vec2(reach / aspect, 0.), y = vec2(0., reach);
  return vec2(gray(uv + x) - gray(uv - x), gray(uv + y) - gray(uv - y));
}
vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  vec3 here = screen(scene(uv)), paint = here;
  // Big loose strokes first, then smaller ones only where there is something to describe
  for (int coat = 0; coat < 8; coat++) {
    float k = float(coat);
    float many = coat < 2 ? 10. : coat < 4 ? 19. : coat < 6 ? 34. : 58.;
    float needed = coat < 2 ? 0. : coat < 4 ? .04 : coat < 6 ? .07 : .075;
    vec2 shift = k * vec2(3.71, 8.13), g = p * many + shift, home = floor(g);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 id = home + vec2(i, j);
      vec2 mid = id + .5 + (vec2(hash(id + k), hash(id + k + 37.)) - .5) * .5;
      vec2 d = g - mid;
      if (dot(d, d) > 1.45) continue;
      vec2 at = clamp((mid - shift) / many / vec2(aspect, 1.), .003, .997);
      vec2 rise = slope(at, .3 / many);
      float steep = length(rise);
      if (steep < needed) continue;
      // Along the edge of a shape, or a loose sweep where there is none
      float sweep = .5 + (noise(at * 5. + 3.) - .5) * 2.4;
      vec2 along = steep > .035 ? vec2(-rise.y, rise.x) / steep : vec2(cos(sweep), sin(sweep));
      vec2 q = vec2(dot(d, along), dot(d, vec2(-along.y, along.x)));
      float seed = hash(id + 71. + k), hair = noise(vec2(q.y * 15. + seed * 50., q.x * .7 + seed * 9.));
      float ends = abs(q.x) / 1.12 + .34 * hair;
      float cover = smoothstep(1.06, .95, ends) * smoothstep(.46, .4, abs(q.y));
      vec3 c = screen(scene(at));
      // Small strokes are placed with care, so they stay on their own shape
      if (coat > 1) cover *= smoothstep(.34, .22, length(c - here));
      else if (length(c - here) > .6) continue;
      float light = dot(c, vec3(.3, .59, .11));
      c = mix(vec3(light), c, 1.22);
      // Every load of paint is mixed a little differently
      c *= .9 + .2 * seed;
      c += (vec3(hash(id + 5.), hash(id + 6.), hash(id + 8.)) - .5) * .075;
      c *= .93 + .13 * hair;
      paint = mix(paint, clamp(c, 0., 1.), cover);
    }
  }
  return paint * (.97 + .06 * noise(p * 260.));
}`,
      },
    },
    camera: { from: [1.5, 1.5, 7.6], at: [-0.62, 1.5, 0], height: 3.05, width: 3.95 },
  },
});
