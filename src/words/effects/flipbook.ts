import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Flipbook',
  summary: 'A sheet of frames played fast',
  meaning:
    'Smoke or an explosion is stored as a grid of small pictures and played one after another, like a paper flipbook. Cheap, and it looks far richer than plain dots.',
  ask: 'Use a flipbook texture for the explosion: play a grid of prerendered frames in order on a camera-facing card, blending between frames so it looks smooth.',
  right: ['The shape changes the whole time', 'No visible jumps between frames'],
  wrong: ['One still picture that only grows and fades', 'Every explosion starting in sync'],
  searches:
    'sprite sheet explosion smoke animation frames texture sheet vfx 2d animated grid subuv atlas boom',
  confusedWith: ['on-twos', 'smoke-and-fire', 'billboard', 'texture-atlas'],
  order: 60,
  picture: {
    kind: 'painted',
    still: 0.62,
    frames: [0.1, 0.4, 0.7, 1.1, 1.6],
    glsl: /* glsl */ `
vec4 blast(vec2 q, float age) {
  float r = length(q), grow = .28 + .62 * pow(age, .45);
  vec2 rise = q - vec2(0., age * .16);
  float a = atan(rise.y, rise.x);
  float lumps = fbm(vec3(rise * 3.1 / (.5 + grow), age * 1.8 + 3.)) + .35 * fbm(vec3(rise * 8., age * 2.4));
  float d = length(rise) / grow + (lumps - .68) * (1.05 + age * .5);
  float body = smoothstep(.98, .62, d) * smoothstep(1.05, .62, age + .32 * lumps * age);
  float heat = smoothstep(1.15, .1, d + age * 1.35);
  vec3 smoke = mix(vec3(.03, .025, .03), vec3(.3, .25, .24), clamp(lumps * 1.1 - .2 + rise.y * .6, 0., 1.));
  vec3 fire = mix(vec3(1.2, .16, .01), vec3(3., 1.7, .35), smoothstep(.3, .85, heat));
  return vec4(mix(smoke, fire, smoothstep(.12, .42, heat)), body);
}
vec3 picture(vec2 p) {
  float t = mod(time, 2.2), n = min(floor(t * 8.), 15.);
  vec3 c = mix(vec3(.12, .14, .2), vec3(.045, .05, .085), p.y * .5 + .5);
  // The sheet on the left, the effect on the right
  float room = min(.57, aspect * .44);
  vec2 s = (p - vec2(-aspect + room + .06, 0.)) / room;
  if (max(abs(s.x), abs(s.y)) < 1.) {
    vec2 g = (vec2(s.x, -s.y) * .5 + .5) * 4., cell = floor(g), f = fract(g) * 2. - 1.;
    float which = cell.x + cell.y * 4.;
    vec4 b = blast(vec2(f.x, -f.y) * 1.02, (which + .4) / 16.);
    bool playing = on > .5 ? which == n : which == 5.;
    c = mix(vec3(.02, .022, .035), b.rgb, b.a);
    if (max(abs(f.x), abs(f.y)) > .93) c = playing ? vec3(1.4, 1.1, .1) : vec3(.16, .18, .24);
    else if (!playing) c *= .5;
    return c;
  }
  vec2 q = (p - vec2(aspect * .53, .02)) / (room * 1.08);
  float ground = p.y + .52;
  if (ground < 0.) c = vec3(.09, .08, .085);
  vec4 b = blast(q, on > .5 ? (n + .4 + fract(t * 8.)) / 16.5 : 5.4 / 16.);
  c += vec3(.9, .3, .06) * .35 * exp(-length(q) * 2.2) * (on > .5 ? smoothstep(1.1, 0., t) : .6);
  return mix(c, b.rgb, b.a);
}
`,
  },
});
