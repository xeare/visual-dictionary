import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Infrared film',
  summary: 'Green plants turn bright pink',
  meaning:
    'Film that also records invisible infrared light, which leaves reflect strongly. Grass and trees come out pink or crimson, water and sky go dark, and everything not alive keeps its color. It looks beautiful and alien.',
  ask: 'Use the infrared film look: turn only living plants from green to vivid pink and crimson, darken water and deepen the sky, and leave stone, roads and buildings as they are.',
  right: ['Only plants change color', 'Water and sky are darker, stone is unchanged'],
  wrong: [
    'The whole picture tinted pink (that is color grading)',
    'Every hue swapped at random',
    'Colors that show heat (that is thermal vision)',
  ],
  searches:
    'aerochrome pink trees red forest surreal alien landscape infra red photography magenta leaves dreamy strange planet kodak',
  confusedWith: ['thermal-vision', 'color-inversion', 'color-grading'],
  order: 31,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 leaf(float light) {
  vec3 green = mix(vec3(.015, .08, .015), vec3(.22, .5, .07), light);
  return mix(green, mix(vec3(.2, .0, .06), vec3(1., .22, .42), light), on);
}
float tree(vec2 q, float s, out float light) {
  q /= s;
  float bumps = .1 * noise(q * 9.) + .05 * noise(q * 21.);
  float d = min(length(q - vec2(0., .75)) - .42, min(length(q - vec2(-.3, .55)) - .3, length(q - vec2(.3, .52)) - .32)) - bumps;
  light = clamp(.25 + .6 * noise(q * 8. + 3.) * noise(q * 17.) * 2. + dot(q - vec2(0., .6), vec2(-.5, .75)), 0., 1.);
  return d * s;
}
float fill(float d) { return smoothstep(.006, -.006, d); }
vec3 picture(vec2 p) {
  vec3 sky = mix(vec3(.62, .8, .92), vec3(.15, .4, .78), smoothstep(-.1, 1., p.y));
  sky = mix(sky, mix(vec3(.5, .68, .78), vec3(.02, .12, .28), smoothstep(-.1, .9, p.y)), on);
  float cloud = smoothstep(.5, .75, fbm(vec2(p.x * 1.6 + 4., p.y * 4.)));
  vec3 c = mix(sky, vec3(.95), cloud * smoothstep(.1, .5, p.y) * .85);
  float peak = p.y - .12 - .5 * fbm(vec2(p.x * 1.5 + 1.3, 2.)) + .1;
  c = mix(c, mix(vec3(.4, .42, .47), vec3(.23, .25, .31), noise(p * vec2(9., 5.))), fill(peak));
  float light;
  // Far bank of trees
  for (int i = 0; i < 11; i++) {
    float f = float(i);
    float d = tree(p - vec2(-1.7 + f * .34, -.12), .25 + .1 * hash(vec2(f, 1.)), light);
    c = mix(c, leaf(light * .75), fill(d));
  }
  float bank = p.y + .06;
  c = mix(c, leaf(.45 + .3 * noise(p * vec2(20., 60.))), fill(bank));
  // Lake, and a stone bridge that never changes
  vec3 lake = mix(mix(vec3(.2, .48, .6), vec3(.35, .62, .72), noise(vec2(p.x * 4., p.y * 34.))), vec3(.01, .06, .1) + .06 * noise(vec2(p.x * 4., p.y * 34.)), on);
  c = mix(c, lake, fill(p.y + .16));
  float bridge = max(box(p - vec2(.25, -.1), vec2(.62, .13), .0), -(length((p - vec2(.25, -.27)) * vec2(.75, 1.)) - .24));
  vec2 brick = p * vec2(13., 22.);
  brick.x += .5 * mod(floor(brick.y), 2.);
  c = mix(c, vec3(.72, .63, .5) * (.75 + .3 * hash(floor(brick))), fill(bridge));
  float near_ = p.y + .62 + .1 * sin(p.x * 2.4 + .6);
  float blades = noise(vec2(p.x * 70., p.y * 9.));
  c = mix(c, leaf(.35 + .65 * blades), fill(near_ - .05 * blades));
  float trunk = box((p - vec2(-.78, -.42)) * turn(.06), vec2(.05, .34), .0);
  c = mix(c, vec3(.13, .08, .06), fill(trunk));
  float big = tree(p - vec2(-.78, -.34), 1.05, light);
  return mix(c, leaf(light), fill(big));
}
`,
  },
});
