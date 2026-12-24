import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Line art',
  summary: 'Only outlines, no shading',
  meaning: 'Just the outlines on a plain background. No color, no shadow, like a coloring book.',
  ask: 'Use line art: clean even outlines on a plain background, with no fill color and no shading.',
  right: ['Clean, even outlines', 'Empty shapes inside'],
  wrong: ['Filled color (that is cel shading)', 'Shading made of many lines (that is hatching)'],
  searches: 'outline outlines ink drawing coloring book sketch blueprint wireframe black white lines contour',
  confusedWith: [
    'cel-shading',
    'hatching',
    'wireframe',
    'blueprint',
    'woodcut',
    'manga',
    'pencil-sketch',
    'outline-highlight',
    'chalkboard',
    'vector-arcade',
  ],
  order: 80,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: { hide: ['stump'] },
    look: {
      // Even light from everywhere, so only real edges are left to draw and no shadows
      sun: 0,
      ambientColor: 0x9a8460,
      ambient: 2,
      effect: {
        depth: true,
        glsl: /* glsl */ `
vec3 hue(vec2 uv) { vec3 c = bright(uv); return c / (c.r + c.g + c.b + .02) + .35 * screen(c); }
vec3 effect(vec2 uv) {
  float here = 1. / distanceAt(uv), sum = 0.;
  float wide = max(.0036, texel.y * 1.2);
  for (int i = 0; i < 8; i++) {
    float a = float(i) * .3927;
    vec2 o = vec2(cos(a) / aspect, sin(a)) * wide, u = uv + o, v = uv - o;
    float sky = abs(solid(u) - solid(v));
    float bump = abs(1. / distanceAt(u) + 1. / distanceAt(v) - 2. * here) / here;
    float seam = length(hue(u) - hue(v)) * step(.5, min(solid(u), solid(v)));
    sum += max(max(sky, smoothstep(.014, .035, bump) * step(.5, solid(uv))), smoothstep(.13, .2, seam));
  }
  float eyes = step(.5, solid(uv)) * smoothstep(.13, .115, length(screen(bright(uv)))) * step(distanceAt(uv), 9.);
  return mix(vec3(1.), vec3(.05), max(eyes, smoothstep(.12, .5, sum / 8.)));
}`,
      },
    },
    camera: { from: [1.3, 1.45, 7.6], at: [0.62, 1.42, 0], height: 2.95, width: 3.8 },
  },
});
