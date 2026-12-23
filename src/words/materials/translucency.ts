import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Translucency',
  summary: 'Light shines through thin things',
  meaning:
    'Thin things such as leaves, paper and curtains light up when the light is behind them. You see the light, but not a clear view of what is there.',
  ask: 'Make it translucent: when lit from behind, let light pass through and light up the front in a brighter, more saturated color.',
  right: ['Backlit leaves glow bright yellow-green', 'Veins and overlaps look darker'],
  wrong: ['Backlit leaves turning black', 'Seeing clearly through them (that is transmission)'],
  searches:
    'leaf leaves backlit glow through paper lampshade curtain foliage sun behind black dark leaves two sided thin',
  confusedWith: ['subsurface-scattering', 'transmission', 'rim-light', 'frosted-glass'],
  order: 100,
  picture: {
    kind: 'painted',
    still: 0.6,
    glsl: /* glsl */ `
vec4 leaf(vec2 p, vec2 stalk, float angle, float size) {
  vec2 q = (p - stalk) * turn(angle + .04 * sin(time * 1.3 + angle * 5.)) / size;
  float along = q.y, wide = .36 * pow(max(sin(PI * clamp(along, 0., 1.)), 0.), .75) * (1.15 - .5 * along);
  float inside = smoothstep(.012, -.012, abs(q.x) - wide) * step(0., along) * step(along, 1.);
  float vein = smoothstep(.016, .004, abs(q.x)) + .75 * smoothstep(.1, .03, abs(fract((along - abs(q.x) * .8) * 8.) - .5)) * step(abs(q.x), wide);
  return vec4(inside, vein, along, q.x);
}
vec3 picture(vec2 p) {
  vec2 sun = vec2(.5, .62);
  float near = length(p - sun);
  vec3 c = mix(vec3(1.2, 1.02, .66), vec3(.32, .52, .52), smoothstep(0., 1.9, near)) + vec3(2.) * smoothstep(.2, .08, near);
  for (int i = 0; i < 9; i++) {
    float f = float(i);
    vec2 at = vec2(-1.5 + f * .33, .98 - .16 * f + .5 * hash(vec2(f, 3.)) - .25);
    vec4 l = leaf(p, at, 2.3 + 1.7 * hash(vec2(f, 1.)), .75 + .35 * hash(vec2(f, 2.)));
    if (l.x < .01) continue;
    vec3 dark = vec3(.03, .075, .025) * (.7 + .5 * l.z);
    vec3 glow = mix(vec3(.52, .85, .06), vec3(.16, .38, .02), clamp(l.y, 0., 1.)) * (1.15 - .32 * near);
    // A leaf over another lets less light through.
    glow *= mix(1., .52, step(luma(c), .5) * step(c.b, .12));
    c = mix(c, mix(dark, glow, on), l.x);
  }
  float branch = abs(p.y - (.78 - .42 * (p.x + 1.2)) - .03 * sin(p.x * 5.)) - .028;
  return mix(c, vec3(.05, .03, .02), smoothstep(.01, -.01, branch));
}
`,
  },
});
