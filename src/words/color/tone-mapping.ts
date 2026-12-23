import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Tone mapping',
  summary: 'Bright areas keep their detail',
  meaning:
    'Squeezes the huge range of light in a scene into what a screen can show, so the sun and sky keep their color and shape instead of turning into a flat white patch.',
  ask: 'Apply filmic tone mapping: compress bright values smoothly so highlights keep color and detail instead of clipping to white, and leave the midtones natural.',
  right: ['Bright areas still show shape and color', 'A smooth step into white'],
  wrong: ['Large flat white areas', 'Everything turning gray and washed out'],
  searches:
    'hdr blown out overexposed white sky clipping aces filmic agx highlights too bright burnt washed exposure sunset',
  confusedWith: [
    'eye-adaptation',
    'color-grading',
    'bloom',
    'color-banding',
    'split-toning',
    'crushed-blacks',
    'overexposure',
  ],
  order: 10,
  picture: {
    kind: 'painted',
    still: 1,
    glsl: /* glsl */ `
vec3 view(vec2 p) {
  // A sunset over the sea, in real light: the sky by the sun is many times brighter than the screen
  vec2 sun = vec2(.28, .1);
  vec2 q = p.y > -.12 ? p : vec2(p.x + .05 * noise(vec2(p.x * 5., p.y * 60. + time)), -.24 - p.y);
  float far = length((q - sun) * vec2(.75, 1.));
  vec3 c = mix(vec3(1.7, .55, .28), vec3(.16, .22, .55), smoothstep(-.1, 1., q.y));
  c += vec3(9., 3.6, .85) * exp(-far * 3.1) + vec3(26., 15., 5.) * smoothstep(.135, .12, length(q - sun));
  float cloud = smoothstep(.46, .66, fbm(vec2(q.x * 1.6 + 3., q.y * 7. + q.x)));
  vec3 lit = vec3(2.4, .55, .32) * (.3 + 5. * exp(-far * 2.6));
  c = mix(c, lit * mix(.35, 1., smoothstep(.75, .5, fbm(vec2(q.x * 3., q.y * 14.)))), cloud * smoothstep(-.1, .15, q.y) * .85);
  if (p.y < -.12) c *= vec3(.5, .46, .55) * (.6 + .6 * noise(vec2(p.x * 9., p.y * 70. + time)));
  return c;
}
vec3 picture(vec2 p) {
  vec3 c = view(p);
  vec3 squeezed = c * .42;
  squeezed = squeezed * (2.51 * squeezed + .03) / (squeezed * (2.43 * squeezed + .59) + .14);
  c = mix(c, squeezed * squeezed * .95, on);
  // A sailboat and a rocky point
  vec2 b = p - vec2(-.42, -.2);
  float boat = min(max(abs(b.y) - .035, abs(b.x) - .17 - b.y * .9), max(b.x * .9 + b.y * .33 - .15, max(-b.x + .008, .05 - b.y)));
  boat = min(boat, max(-b.x * 1.5 + b.y * .3 - .15, max(b.x + .012, .05 - b.y)));
  float rock = p.y + .34 - .34 * smoothstep(.5, 1.4, p.x) * (.7 + .5 * noise(vec2(p.x * 7., 1.)));
  return mix(c, vec3(.018, .012, .03), step(min(boat, rock + .4 * smoothstep(.75, .5, p.x)), 0.));
}
`,
  },
});
