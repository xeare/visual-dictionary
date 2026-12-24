import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Frosted glass',
  summary: 'Glass that blurs what is behind',
  meaning:
    'Glass with a finely roughened surface. Light and color still come through, but shapes behind it melt into soft blobs, and the further back they are, the softer they get. Think of a shower door.',
  ask: 'Make the glass frosted: let light and color through but blur everything behind it, more the further away it is, with a faint milky tint. Do not just lower its opacity.',
  right: [
    'Colors come through but outlines do not',
    'Things touching the glass are sharper than things far behind',
  ],
  wrong: [
    'A sharp view through a grey tint',
    'A solid white panel that hides everything',
    'Ice crystals growing over it (that is ice and frost)',
  ],
  searches:
    'shower door bathroom window privacy glass blurred panel matte glass milky acrylic glassmorphism blurry see through satin etched',
  confusedWith: ['transmission', 'translucency', 'ice-and-frost', 'cracked-glass'],
  order: 112,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float cover(float d, float blur) { return smoothstep(blur, -blur, d); }
vec3 behind(vec2 p, float b) {
  vec3 c = mix(vec3(.93, .72, .42), vec3(.98, .86, .62), smoothstep(-1., 1., p.y));
  // A window far back, then a table with a plant and a bottle.
  c = mix(c, vec3(.55, .82, .98), cover(box(p - vec2(.55, .48), vec2(.33, .34), .02), b * 1.5));
  c = mix(c, vec3(.98, .95, .9), cover(min(abs(p.x - .55), abs(p.y - .48)) - .018, b * 1.5) * cover(box(p - vec2(.55, .48), vec2(.33, .34), .02), b * 1.5) * (1. - smoothstep(.02, .15, b)));
  c = mix(c, vec3(.35, .13, .07), cover(p.y + .62, b));
  float leaves = 9.;
  for (int i = 0; i < 7; i++) {
    float a = (float(i) - 3.) * .36;
    vec2 q = (p - vec2(-.42, -.18)) * turn(-a);
    leaves = min(leaves, (length(vec2(q.x * 3.6, q.y - .38)) - .4) * .4);
  }
  c = mix(c, vec3(.05, .36, .12), cover(leaves, b));
  c = mix(c, vec3(.75, .16, .07), cover(max(box(p - vec2(-.42, -.4), vec2(.25, .23), .04), abs(p.x + .42) - .2 - (p.y + .4) * .2), b));
  float bottle = min(box(p - vec2(.42, -.36), vec2(.14, .28), .07), box(p - vec2(.42, -.02), vec2(.05, .16), .02));
  return mix(c, vec3(.06, .2, .62), cover(bottle, b));
}
vec3 picture(vec2 p) {
  // The pane covers all but a strip at the left, so the same things show with and without glass over them.
  float pane = box(p - vec2(.14, .02), vec2(.86, .84), .05), inside = step(pane, 0.);
  float frost = inside * on;
  vec3 c = behind(p, mix(.006, .2, frost));
  c = mix(c, vec3(.94, .97, 1.), frost * (.17 + .05 * hash(floor(p * 260.))));
  // Same glass edge and same reflection for both.
  c += inside * vec3(.07) * smoothstep(.02, 0., abs(fract((p.x + p.y * .6) * .8 + .1) - .5) - .09) * (1. - on * .6);
  c = mix(c, vec3(.8, .95, .95), smoothstep(.016, .006, abs(pane)));
  return c;
}
`,
  },
});
