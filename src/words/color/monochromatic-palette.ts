import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Monochromatic palette',
  summary: 'One hue, from dark to light',
  meaning:
    'Everything uses a single hue, such as blue, in many lighter, darker, stronger and paler versions. It feels unified and moody. Because hue cannot separate things, light against dark has to do that job.',
  ask: 'Use a monochromatic palette: pick one hue and build everything from lighter, darker, stronger and paler versions of it. Separate shapes by brightness, not by adding a second hue.',
  right: ['Every color is the same hue', 'Shapes still stand apart by brightness'],
  wrong: [
    'A colored film laid over full-color art (that is color grading)',
    'Exactly two inks (that is duotone)',
    'Plain grey (that is desaturation)',
  ],
  searches:
    'monochrome single color one color all blue all red tonal shades tints unified palette scheme gris limbo minimal mood',
  confusedWith: ['duotone', 'limited-palette', 'color-grading', 'sepia', 'analogous-colors'],
  order: 37,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float fill(float d) { return smoothstep(.006, -.006, d); }
// The color itself, or the one violet hue at the same brightness.
vec3 ink(vec3 c) {
  float v = pow(luma(c), 1. / 2.2);
  vec3 violet = mix(vec3(.04, .008, .1), vec3(.3, .07, .62), smoothstep(0., .55, v));
  return mix(c, mix(violet, vec3(.9, .8, 1.), smoothstep(.42, 1., v)), on);
}
vec3 picture(vec2 p) {
  vec3 c = ink(mix(vec3(1., .86, .5), vec3(.2, .62, .85), smoothstep(-.2, 1., p.y)));
  c = mix(c, ink(vec3(1., .97, .82)), fill(length(p - vec2(.5, .5)) - .2));
  c = mix(c, ink(vec3(.36, .55, .68)), fill(p.y - .1 - .5 * noise(vec2(p.x * 1.7 + 1., 1.))));
  c = mix(c, ink(vec3(.14, .42, .32)), fill(p.y + .12 - .42 * noise(vec2(p.x * 2. + 5.5, 4.))));
  c = mix(c, ink(vec3(.3, .5, .08)), fill(p.y + .42 - .16 * sin(p.x * 1.6 + 2.6)));
  vec2 h = p - vec2(-.42, -.36);
  c = mix(c, ink(vec3(.92, .8, .55)), fill(box(h - vec2(0., .14), vec2(.26, .2), 0.)));
  c = mix(c, ink(vec3(.5, .2, .1)), fill(box(h - vec2(.1, .04), vec2(.055, .1), 0.)));
  c = mix(c, ink(vec3(.35, .75, .95)), fill(box(h - vec2(-.1, .17), vec2(.065, .06), 0.)));
  c = mix(c, ink(vec3(.78, .07, .05)), fill(max(abs(h.x) * .75 + h.y - .6, .32 - h.y)));
  for (int i = 0; i < 3; i++) {
    vec2 q = p - vec2(.18 + float(i) * .36, -.42 - .06 * float(i));
    c = mix(c, ink(vec3(.22, .1, .05)), fill(box(q - vec2(0., .03), vec2(.02, .08), 0.)));
    c = mix(c, ink(vec3(.95, .42, .06)), fill(length(vec2(q.x, (q.y - .24) * .8)) - .145));
  }
  return mix(c, ink(vec3(.04, .16, .06)), fill(p.y + .74 - .05 * sin(p.x * 3.)));
}
`,
  },
});
