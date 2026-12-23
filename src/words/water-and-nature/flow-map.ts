import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Flow map',
  summary: 'Water streams around obstacles',
  meaning:
    'A map that tells the water which way to move at every point, so a river runs faster in the middle, bends with its banks and curls around rocks.',
  ask: "Use a flow map: move the water's surface along the river's course, faster in the middle, splitting around rocks and slowing near the banks.",
  right: ['Streaks split and rejoin around rocks', 'They follow every bend'],
  wrong: ['The whole surface sliding in one straight direction', 'Water flowing straight through rocks'],
  searches:
    'river current stream direction around rocks lava flowing texture scrolling moving water swirl eddy flow',
  confusedWith: ['foam', 'ripples', 'waterfall', 'lava-flow', 'scrolling-texture'],
  order: 60,
  picture: {
    kind: 'painted',
    still: 1,
    glsl: /* glsl */ `
float bankAt(float x) { return .34 * sin(x * 1.75 + .4); }
const vec3 stones[3] = vec3[3](vec3(-.52, -.2, .15), vec3(.35, .3, .17), vec3(.95, .42, .1));
// Which streamline a point is on: lines bend with the river and squeeze past the stones
float stream(vec2 p) {
  float s = p.y - bankAt(p.x);
  for (int i = 0; i < 3; i++) {
    vec2 q = p - stones[i].xy;
    q.y -= bankAt(p.x) - bankAt(stones[i].x);
    float r2 = dot(q, q);
    s -= q.y * min(stones[i].z * stones[i].z * 1.35 / max(r2, .001), 1.);
  }
  return s;
}
vec3 picture(vec2 p) {
  float across = p.y - bankAt(p.x), half_ = .56;
  vec3 grass = mix(vec3(.13, .3, .06), vec3(.3, .46, .1), noise(p * 26.) * .6 + noise(p * 6.) * .4);
  vec3 c = grass;
  float edge = half_ - abs(across) + .05 * (noise(p * 7.) - .5);
  if (edge < .08) c = mix(vec3(.4, .3, .17) * (.8 + .4 * noise(p * 30.)), grass, smoothstep(.04, -.04, edge));
  if (edge > .02) {
    float s = mix(p.y * .92 + p.x * .06, stream(p), on), speed = mix(1., mix(.35, 1.25, smoothstep(0., .5, edge)), on);
    float move = p.x * 2.2 - time * .9;
    vec3 water = mix(vec3(.05, .34, .42), vec3(.02, .17, .3), smoothstep(0., .5, edge));
    float streak = noise(vec2(move, s * 26.)) * .55 + noise(vec2(move * 1.9 + 5., s * 58.)) * .45;
    water += vec3(.45, .62, .62) * smoothstep(.55, .78, streak) * .75;
    water = mix(water, vec3(.9, 1., 1.), smoothstep(.7, .84, streak));
    c = mix(c, water, smoothstep(.02, .05, edge));
  }
  for (int i = 0; i < 3; i++) {
    vec2 q = p - stones[i].xy;
    float d = length(q) - stones[i].z * .94 + .04 * (noise(p * 11.) - .5);
    c = mix(c, c * .55, smoothstep(.05, 0., length(q - vec2(.03, -.04)) - stones[i].z));
    if (d < 0.) c = vec3(.42, .4, .38) * clamp(.75 + (q.y - q.x) * 2.6, .35, 1.4) * (.85 + .3 * fbm(p * 16.));
  }
  return c;
}
`,
  },
});
