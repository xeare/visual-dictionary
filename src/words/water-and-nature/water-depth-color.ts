import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Water depth color',
  summary: 'Clear shallows, dark blue deep',
  meaning:
    'Water takes on more color the deeper it is. You see the sand clearly near the beach, then turquoise, then dark blue where it gets deep.',
  ask: 'Color the water by depth: clear near the shore so the bottom shows, through turquoise, to dark blue in deep parts, with a soft transition.',
  right: ['You can tell shallow from deep at a glance', 'The bottom fades out gradually'],
  wrong: ['One flat blue everywhere', 'A hard line where water meets sand'],
  searches:
    'tropical beach turquoise shallow deep ocean color transparent shoreline island clear water gradient blue lagoon',
  confusedWith: ['foam', 'underwater-fog', 'wet-shoreline'],
  order: 40,
  picture: {
    kind: 'painted',
    still: 1,
    glsl: /* glsl */ `
float ground(vec2 p) {
  float island = .62 - length((p - vec2(-.42, .12)) * vec2(.9, 1.15)) + .3 * (fbm(p * 2.3 + 1.) - .5);
  float islet = .16 - length(p - vec2(.92, -.5)) * .85 + .16 * (fbm(p * 4.) - .5);
  return max(island, islet);
}
vec3 picture(vec2 p) {
  float h = ground(p);
  vec3 sand = vec3(.86, .7, .45) * (.9 + .16 * fbm(p * 24.));
  vec3 c;
  if (h > 0.) {
    c = sand;
    float green = smoothstep(.12, .16, h + .1 * (noise(p * 9.) - .5));
    float trees = noise(p * 17.) * .6 + noise(p * 37.) * .4;
    c = mix(c, mix(vec3(.035, .16, .04), vec3(.22, .45, .1), trees), green);
    c = mix(c, c * .6, green * smoothstep(.55, .35, noise((p + vec2(.02, -.02)) * 17.)));
  } else {
    float deep = -h;
    vec3 bottom = mix(sand, vec3(.28, .33, .2), smoothstep(.55, .62, fbm(p * 5. + 7.)) * smoothstep(.03, .1, deep));
    vec3 seen = bottom * exp(-deep * vec3(9., 2.3, 1.7));
    vec3 body = mix(vec3(.05, .55, .55), vec3(.006, .07, .2), smoothstep(.02, .55, deep));
    vec3 real = seen + body * (1. - exp(-deep * 5.));
    c = mix(vec3(.02, .2, .4), real, on);
  }
  float sparkle = noise(p * 26. + vec2(time * .5, 0.)) * noise(p * 31. - vec2(0., time * .6));
  if (h < 0.) c += vec3(.5) * smoothstep(.52, .75, sparkle);
  // A boat, for size
  vec2 q = (p - vec2(.42, .48)) * turn(.6);
  float hull = max(length(q * vec2(1., 2.6)) - .11, -q.x - .08);
  if (length((q + vec2(-.015, .03)) * vec2(1., 2.4)) < .11 && hull > 0. && h < 0.) c *= .7;
  if (hull < 0.) c = hull > -.03 ? vec3(.92) : vec3(.5, .28, .13);
  return c;
}
`,
  },
});
