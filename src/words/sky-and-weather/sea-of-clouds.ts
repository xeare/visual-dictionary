import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Sea of clouds',
  summary: 'Mountaintops rise above a cloud blanket',
  meaning:
    'You stand above the clouds, which fill the valleys like a white ocean, and only the peaks stick out like islands. It makes a place feel very high and peaceful.',
  ask: 'Add a sea of clouds: a flat, soft white cloud layer below the camera filling the valleys, with only peaks rising through it, lit from the side by a low sun, drifting slowly.',
  right: ['Peaks stick out like islands', 'The cloud tops form one level surface'],
  wrong: [
    'Clouds above you, as on a normal day',
    'The fog reaches up over the peaks',
    'Thin mist with the ground still showing (that is height fog)',
  ],
  searches:
    'above the clouds mountain top cloud ocean inversion floating islands heaven high altitude airplane view peaks fuji sky kingdom temple',
  confusedWith: ['height-fog', 'volumetric-clouds', 'aerial-perspective'],
  order: 44,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float ridge(float x, float f) {
  float peaks = 0., size = .5;
  float q = x * (1.1 + f * .25) + f * 5.3;
  for (int i = 0; i < 5; i++) { peaks += (1. - abs(noise(vec2(q, f)) * 2. - 1.)) * size; q = q * 2.1 + 3.; size *= .5; }
  return peaks;
}
vec3 picture(vec2 p) {
  vec2 sun = vec2(-.72, .42);
  vec3 c = mix(vec3(1., .62, .36), vec3(.2, .3, .6), smoothstep(-.05, 1., p.y));
  c += vec3(1., .6, .25) * exp(-length(p - sun) * 3.2) * .7;
  c = mix(c, vec3(1.7, 1.4, 1.), smoothstep(.075, .065, length(p - sun)));
  for (int i = 0; i < 5; i++) {
    // Each row is nearer and lower: peaks first, then whatever fills the valley in front of them
    float f = float(i), base = .1 - f * .235, near = f / 4.;
    float h = base + max(ridge(p.x * (1.15 - .13 * f), f + 1.) - .5, -.1 + .09 * sin(p.x * (2.6 - f * .3) + f * 2.)) * (1.15 + .5 * f);
    if (p.y < h) {
      vec2 q = p * (9. - f) + f * 7.;
      float slope = ridge((p.x + .015) * (1.15 - .13 * f), f + 1.) - ridge((p.x - .015) * (1.15 - .13 * f), f + 1.);
      float lit = smoothstep(-.12, .12, slope * 1.6 + .5 * (fbm(vec2(q.x + q.y * .7, q.y * .5)) - .5));
      vec3 rock = mix(vec3(.1, .1, .2), vec3(.62, .34, .22), lit);
      float snow = smoothstep(.13, .05, h - p.y + .12 * (fbm(q * 1.6) - .3));
      rock = mix(rock, mix(vec3(.4, .42, .68), vec3(1.05, .85, .68), lit), snow);
      vec3 valley = mix(vec3(.07, .15, .1), vec3(.2, .32, .14), fbm(q * vec2(.9, 1.7)));
      rock = mix(rock, valley, smoothstep(base + .05, base - .07, p.y + .08 * (fbm(q) - .5)));
      // Morning haze in the valleys
      rock = mix(rock, vec3(.66, .56, .56), .5 * smoothstep(base + .02, base - .3, p.y));
      c = mix(rock, vec3(.84, .56, .48), (1. - near) * .5);
    }
    if (on > .5) {
      float x = p.x * (4.2 - f * .75) + time * (.03 + f * .015) + f * 9.;
      float swell = .55 * abs(noise(vec2(x, f)) - .5) * 2. + .3 * abs(noise(vec2(x * 2.4, f + 5.)) - .5) * 2.;
      float top = base + .035 - (.05 + .05 * near) * swell * 1.5, down = top - p.y;
      float puff = fbm(vec2(x * 1.5, p.y * (15. - f * 2.4) + f * 7.));
      float glow = .62 * smoothstep(.11 + .07 * near, 0., down) + .75 * smoothstep(.36, .72, puff) * smoothstep(.0, .06, down + .03);
      vec3 white = mix(vec3(.5, .47, .7), vec3(1.15, .95, .82), clamp(glow, 0., 1.));
      c = mix(c, mix(white, vec3(1., .76, .62), (1. - near) * .35), smoothstep(-.008, .02 + .02 * near, down));
    }
  }
  return c;
}
`,
  },
});
