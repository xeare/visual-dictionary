import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Night vision',
  summary: 'Faint light amplified into glowing green',
  meaning:
    'Goggles that boost the tiniest light so you can see without lamps, shown in shades of green. The picture is grainy, bright things flare, and the edges fall away into black.',
  ask: 'Add night vision: brighten the dark scene strongly, show it only in shades of green, and add moving grain, flaring bright spots and a dark round edge. Keep normal shading, not heat colors.',
  right: ['A scene too dark to see becomes readable', 'Green shades, moving grain, dark round edge'],
  wrong: [
    'A green tint over a picture that is still dark',
    'Bodies glowing by heat (that is thermal vision)',
    'Colors other than green',
  ],
  searches:
    'nightvision goggles green nvg splinter cell military stealth pitch black seeing amplified grainy spy soldier modern warfare',
  confusedWith: ['thermal-vision', 'scanlines', 'film-grain', 'moonlight'],
  order: 33,
  picture: {
    kind: 'scene',
    still: 0.3,
    setting: {
      sky: [0x060912, 0x101828],
      ambient: 0.16,
      ambientColor: 0x8098d0,
      sun: 0.22,
      sunColor: 0x9ab4ff,
      ground: 0.14,
    },
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  float light = 0.;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * .785;
    light += dot(scene(uv + vec2(cos(a) / aspect, sin(a)) * .012), vec3(.3, .55, .15)) * .06;
  }
  light += dot(scene(uv), vec3(.3, .55, .15)) * .62;
  light = 1. - exp(-pow(light, .8) * 62.);
  float grain = hash(floor(even(uv) * 230.) + floor(time * 14.) * 7.3) - .5;
  light = clamp(light + grain * .16, 0., 1.);
  vec3 c = mix(vec3(.0, .07, .03), vec3(.1, .85, .25), smoothstep(0., .75, light));
  c = mix(c, vec3(.82, 1., .75), smoothstep(.72, 1., light));
  float edge = length((uv - .5) * vec2(min(aspect, 1.3), 1.) * 1.);
  return c * smoothstep(.64, .5, edge);
}
`,
      },
    },
  },
});
