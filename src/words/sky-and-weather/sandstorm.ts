import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Sandstorm',
  summary: 'A wall of sand swallows everything',
  meaning:
    'Strong wind lifts so much sand that a towering brown wall rolls over the land. Inside it the sun is a dim disc and you can only see a few steps ahead.',
  ask: 'Add a sandstorm: a tall, billowing wall of brown sand rolling in, streaks of sand blowing low along the ground, visibility dropping to a few meters inside, and a dim orange sun.',
  right: ['Billowing front with rounded lumps', 'Buildings vanish one after another'],
  wrong: [
    'An even brown tint over the picture',
    'A few specks floating gently (that is dust haze)',
    'Sand moving in every direction at once',
  ],
  searches:
    'desert storm dust storm haboob mad max dune cannot see brown wall wind blowing sand mummy low visibility orange',
  confusedWith: ['dust-haze', 'volumetric-fog', 'tornado', 'heat-shimmer', 'rippled-sand'],
  order: 82,
  picture: {
    kind: 'painted',
    still: 2,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.85, .68, .42), vec3(.2, .5, .72), smoothstep(-.35, .8, p.y));
  float ground = -.42 + .03 * sin(p.x * 2.3);
  // Dunes behind, then a small town with domes
  float dune = -.26 + .1 * sin(p.x * 1.8 + 1.) + .03 * sin(p.x * 5.);
  if (p.y < dune) c = mix(vec3(.72, .46, .2), vec3(.86, .6, .3), smoothstep(-.4, -.1, p.y));
  for (int i = 0; i < 9; i++) {
    float f = float(i), x = -1.34 + f * .33, tall = .14 + .2 * hash(vec2(f, 3.)), wide = .1 + .06 * hash(vec2(f, 5.));
    vec2 q = p - vec2(x, ground);
    vec3 wall = mix(vec3(.72, .5, .29), vec3(.5, .31, .17), smoothstep(-.2, .2, q.x / wide));
    if (abs(q.x) < wide && q.y > -.1 && q.y < tall) {
      c = wall;
      if (abs(abs(q.x) - wide * .45) < .018 && abs(q.y - tall * .62) < .032) c = vec3(.13, .07, .04);
      if (abs(q.x) < .026 && q.y < .085) c = vec3(.13, .07, .04);
    }
    if (mod(f, 2.) < .5 && q.y > tall - .01 && length((q - vec2(0., tall)) * vec2(1., .9)) < wide * .72) c = mix(vec3(.12, .5, .5), vec3(.05, .26, .3), smoothstep(-.1, .1, q.x));
    if (i == 5 && abs(q.x - .16) < .028 && q.y > -.1 && q.y < .6) c = wall * 1.1;
    if (i == 5 && length((q - vec2(.16, .6)) * vec2(1., .7)) < .045) c = vec3(.12, .45, .46);
  }
  if (p.y < ground) c = mix(vec3(.9, .64, .34), vec3(.72, .46, .22), smoothstep(ground, -1., p.y)) * (.9 + .16 * noise(vec2(p.x * 5., p.y * 34.)));
  if (on < .5) return c;
  // The wall comes from the right, with a lumpy front
  float roll = time * .12;
  vec2 s = p * 1.9 + vec2(roll, -roll * .7);
  float lumps = fbm(s) * .62 + abs(noise(s * 2.2 + 4.) - .5) * .32 + .14 * noise(s * 5.);
  float edge = p.x + .16 - .1 * p.y + (lumps - .5) * .85;
  float top = .95 - p.y + (lumps - .5) * .9;
  float inside = smoothstep(.0, .1, edge) * smoothstep(-.02, .1, top);
  float shade = smoothstep(.25, .7, fbm(s * 1.5 + vec2(.16, -.2)) * .7 + lumps * .5);
  vec3 sand = mix(vec3(.3, .15, .06), vec3(.82, .5, .22), shade);
  sand = mix(sand, vec3(.56, .32, .14), smoothstep(.1, 1.1, edge) * .75);
  // The sun, only just showing through
  sand = mix(sand, vec3(1.25, .72, .3), smoothstep(.1, .085, length(p - vec2(.82, .5))) * .75);
  c = mix(c, sand, inside * mix(.94, 1., smoothstep(0., .5, edge)));
  // Sand blowing along the ground in front of it
  float streak = noise(vec2(p.x * 2.2 + time * 2.4, p.y * 38.)) * noise(vec2(p.x * 5. + time * 3.4, p.y * 16.));
  c = mix(c, vec3(.86, .58, .3), smoothstep(.22, .55, streak) * smoothstep(-.2, -.6, p.y) * .75);
  return mix(c, vec3(.8, .52, .25), .12);
}
`,
  },
});
