import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Heat shimmer',
  summary: 'Wavy air above hot ground',
  meaning:
    'Hot air bends light, so everything behind it wobbles. Seen over desert roads, fires and jet engines, sometimes with a fake puddle on the road.',
  ask: 'Add heat shimmer: gently distort what is behind the hot area with small rising waves, strongest near the heat and fading upward.',
  right: ['Waves rise and never repeat', 'Strongest close to the hot surface'],
  wrong: ['The entire screen wobbling, like being underwater', 'Large, slow waves'],
  searches:
    'heat haze wave distortion desert road mirage hot air fire wobble summer jet engine refraction wavy',
  confusedWith: ['lens-distortion', 'refraction', 'underwater-fog', 'sandstorm'],
  order: 90,
  picture: {
    kind: 'painted',
    still: 1.4,
    glsl: /* glsl */ `
vec3 desert(vec2 p) {
  vec3 c = mix(vec3(.95, .82, .6), vec3(.25, .52, .8), smoothstep(-.05, .8, p.y));
  c = mix(c, vec3(3., 2.7, 2.), smoothstep(.13, .12, length(p - vec2(.75, .62))));
  float mesa = max(abs(p.x + .7) - .42 - .2 * step(p.y, .16) + .1 * noise(vec2(p.y * 9., 1.)), p.y - .32);
  c = mix(c, vec3(.66, .32, .18) * (.8 + .3 * noise(vec2(p.x * 3., p.y * 22.))), step(mesa, 0.));
  float mesa2 = max(abs(p.x - .62) - .2 - .22 * step(p.y, .1), p.y - .2);
  c = mix(c, vec3(.74, .43, .27), step(mesa2, 0.));
  if (p.y < 0.) {
    float deep = 1. / (.02 - p.y), x = p.x * deep;
    c = vec3(.78, .55, .32) * (.85 + .25 * noise(vec2(x * 3., deep * 5.)));
    c = mix(c, vec3(.16, .15, .16), step(abs(x), 1.05));
    if (abs(x) < .06 && fract(deep * .42 + .2) < .5) c = vec3(.95, .75, .15);
    if (abs(abs(x) - .92) < .035) c = vec3(.85);
  }
  // A truck coming this way
  vec2 q = (p - vec2(.0, .085)) / 1.15;
  if (box(q, vec2(.1, .115), .015) < 0.) {
    c = vec3(.62, .07, .05);
    if (box(q - vec2(0., .055), vec2(.08, .035), .01) < 0.) c = vec3(.1, .16, .22);
    if (box(q - vec2(0., -.03), vec2(.055, .03), 0.) < 0.) c = vec3(.55) * step(.4, fract(q.y * 90.));
    if (length(vec2(abs(q.x) - .075, q.y + .04)) < .014) c = vec3(2.2, 2.1, 1.6);
  }
  if (box(vec2(abs(q.x) - .075, q.y + .115), vec2(.02, .018), 0.) < 0.) c = vec3(.02);
  float cactus = min(box(p - vec2(-.62, -.1), vec2(.035, .22), .034), min(box(p - vec2(-.71, -.03), vec2(.022, .08), .02), box(p - vec2(-.67, -.09), vec2(.05, .02), .018)));
  return mix(c, vec3(.1, .24, .1), step(cactus, 0.));
}
vec3 picture(vec2 p) {
  if (on < .5) return desert(p);
  float hot = smoothstep(.62, .02, p.y) * smoothstep(-.6, -.1, p.y);
  vec2 q = vec2(p.x * 9., p.y * 15. - time * 2.6);
  vec2 bend = vec2(noise(q) - .5 + .6 * (noise(q * 2.1 + 7.) - .5), (noise(q + 31.) - .5) * .6);
  vec2 at = p + bend * hot * vec2(.062, .03);
  vec3 c = desert(at);
  // The fake puddle
  float puddle = smoothstep(.05, .0, abs(p.y + .035 + bend.y * .03) - .012) * smoothstep(.9, .3, abs(p.x));
  return mix(c, desert(vec2(at.x, .05 - at.y)) * vec3(.9, .97, 1.08), puddle * .8);
}
`,
  },
});
