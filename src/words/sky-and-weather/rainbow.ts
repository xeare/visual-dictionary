import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Rainbow',
  summary: 'Colored arc opposite the sun',
  meaning:
    'When the sun is behind you and rain is ahead, a circle of colors appears, red on the outside and violet inside. The sky inside the arc is a little brighter.',
  ask: 'Add a rainbow: a soft, see-through arc of blended colors, red outside to violet inside, opposite the sun, in front of dark rain clouds, with slightly brighter sky inside it.',
  right: ['Red is on the outer edge', 'You can see clouds and hills through it'],
  wrong: [
    'Solid stripes painted on the sky',
    'Colors in the wrong order',
    'The sun and the rainbow on the same side',
  ],
  searches:
    'colorful arc sky after rain seven colors arch happy hopeful double rainbow pot of gold sun shower prism',
  confusedWith: ['dispersion', 'iridescence', 'rain'],
  order: 62,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 hue(float t) {
  // 0 violet to 1 red
  vec3 c = vec3(.32, .05, .75);
  c = mix(c, vec3(.05, .2, 1.), smoothstep(.08, .28, t));
  c = mix(c, vec3(.05, .85, .3), smoothstep(.3, .48, t));
  c = mix(c, vec3(1., .85, .05), smoothstep(.48, .64, t));
  c = mix(c, vec3(1., .38, .02), smoothstep(.66, .8, t));
  return mix(c, vec3(1., .04, .04), smoothstep(.8, .95, t));
}
vec3 picture(vec2 p) {
  // Dark clouds moving off, sunlit land
  float cloud = fbm(p * vec2(1.1, 2.) + vec2(time * .02, 5.));
  vec3 c = mix(vec3(.13, .19, .27), vec3(.36, .45, .54), smoothstep(.3, .75, cloud + .12 * p.x));
  c = mix(c, vec3(.5, .62, .7), smoothstep(.25, -.35, p.y) * .6);
  if (on > .5) {
    float r = length(p - vec2(.12, -.72)), wide = .15, t = (r - 1.12) / wide;
    c += vec3(.09, .1, .1) * smoothstep(1.13, 1.05, r);
    float band = smoothstep(-.12, .12, t) * smoothstep(1.12, .88, t);
    c += hue(t) * band * .62;
    float t2 = (r - 1.56) / .2, second = smoothstep(-.1, .2, t2) * smoothstep(1.1, .8, t2);
    c += hue(1. - t2) * second * .13;
  }
  for (int i = 0; i < 3; i++) {
    float f = float(i), hill = -.3 - f * .19 + .13 * sin(p.x * (1.7 + f * .5) + f * 2.4 + .6);
    if (p.y < hill) {
      c = mix(vec3(.24, .42, .26), vec3(.3, .55, .08), f * .5) * (.72 + .5 * noise(p * vec2(9., 26.) + f * 9.));
      if (i == 2) c = mix(c, vec3(.62, .55, .12), .5 * step(.55, fract((p.x + p.y * .6) * 9.)));
    }
    if (i == 1) {
      // A farmhouse
      vec2 q = p - vec2(-.62, -.35);
      if (abs(q.x) < .13 && q.y > -.12 && q.y < .06) c = vec3(.9, .86, .76) * (q.x > .04 ? .7 : 1.);
      if (q.y > .055 && q.y < .17 - abs(q.x) * .7) c = vec3(.62, .13, .07);
      if (max(abs(q.x + .04), abs(q.y + .02)) < .028) c = vec3(.1, .15, .2);
      vec2 t = p - vec2(.7, -.32);
      if (length(t * vec2(1., .85)) < .14 + .02 * noise(t * 30.)) c = vec3(.1, .3, .07) * (1. + .9 * smoothstep(-.1, .12, t.y - t.x));
      if (abs(t.x) < .015 && t.y < -.1 && t.y > -.27) c = vec3(.16, .09, .05);
    }
  }
  return c;
}
`,
  },
});
