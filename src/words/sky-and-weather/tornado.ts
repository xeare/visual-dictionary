import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Tornado',
  summary: 'A spinning funnel touches the ground',
  meaning:
    'A column of whirling air hangs from a dark storm cloud and narrows down to the ground, where it throws up a ring of dust and pieces of whatever it hits.',
  ask: 'Add a tornado: a tall funnel joined to a dark cloud, wide at the top and narrow at the ground, bending slowly, with spinning streaks, a dust cloud at its foot and circling debris.',
  right: ['It joins smoothly into the cloud above', 'Dust and pieces circle its foot'],
  wrong: [
    'A straight cone that does not bend',
    'It slides about without spinning',
    'It touches the ground without lifting anything',
  ],
  searches:
    'twister cyclone whirlwind funnel cloud wizard of oz storm chasers spinning wind destroys house vortex hurricane swirl',
  confusedWith: ['sandstorm', 'lightning-storm', 'smoke-and-fire'],
  order: 84,
  picture: {
    kind: 'painted',
    still: 2,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  float ground = -.56;
  vec3 c = mix(vec3(.56, .58, .42), vec3(.2, .26, .27), smoothstep(-.5, .75, p.y));
  float cloud = fbm(p * vec2(1.3, 3.) + vec2(time * .05, 1.)), lumps = fbm(p * vec2(2.8, 5.) + vec2(-time * .04, 6.));
  c = mix(c, mix(vec3(.05, .065, .08), vec3(.24, .28, .3), smoothstep(.3, .75, lumps)), smoothstep(.28, .62, p.y + (cloud - .5) * .55 + on * .3 * exp(-abs(p.x - .3) * 2.4)));
  if (p.y < ground) c = mix(vec3(.42, .38, .12), vec3(.2, .2, .07), smoothstep(ground, -1., p.y)) * (.75 + .5 * noise(vec2(p.x * 26. / (.2 - p.y), p.y * 22.)));
  // A road, a farmhouse and a fence
  float road = abs(p.x + .55 + (p.y - ground) * .5) - (ground - p.y) * .3 - .01;
  if (p.y < ground && road < 0.) c = vec3(.34, .3, .25);
  vec2 h = p - vec2(-.86, ground);
  if (abs(h.x) < .17 && h.y > -.03 && h.y < .16) c = vec3(.72, .68, .58) * (h.x > .05 ? .65 : 1.);
  if (h.y > .155 && h.y < .29 - abs(h.x) * .62) c = vec3(.32, .1, .07);
  if (max(abs(abs(h.x) - .08), abs(h.y - .08)) < .028) c = vec3(.95, .7, .25);
  if (on < .5) return c;
  float up = clamp((p.y - ground) / 1.25, 0., 1.);
  float middle = .32 + .13 * sin(up * 3.4 + time * .5) * (1. - up * .4) + .05 * sin(up * 8. - time * 1.1);
  float wide = .035 + .1 * up + .62 * up * up * up * up;
  wide *= 1. + .16 * (noise(vec2(up * 11. - time * 1.4, 3.)) - .5);
  float across = (p.x - middle) / wide;
  if (p.y > ground - .01) {
    float round_ = sqrt(max(1. - across * across, 0.)), angle = asin(clamp(across, -1., 1.));
    // Streaks climb as they turn
    float streak = noise(vec2(angle * 2.2 - time * 4.5 + up * 5., up * 17. - angle * 1.4)) * .6 + noise(vec2(angle * 5. - time * 7., up * 40. - angle * 3.)) * .4;
    vec3 funnel = mix(vec3(.085, .09, .095), vec3(.44, .43, .38), smoothstep(.2, .85, streak * .75 + .35 * (.5 - .5 * across)));
    funnel *= .55 + .5 * round_;
    float solid = smoothstep(1.06, mix(.8, .3, up), abs(across)) * smoothstep(1., .72, up + (cloud - .5) * .5);
    c = mix(c, funnel, solid);
  }
  // Dust at its foot
  float footX = .32 + .13 * sin(time * .5) + .05 * sin(-time * 1.1);
  vec2 q = (p - vec2(footX, ground + .02)) * vec2(1., 1.9);
  float dust = fbm(q * 4.5 + vec2(-time * 1.2, -time * .5)), puff = smoothstep(.42, .1, length(q) + (.5 - dust) * .42);
  c = mix(c, mix(vec3(.22, .17, .09), vec3(.6, .5, .32), smoothstep(.3, .7, dust)), puff * .95);
  // Pieces going round
  for (int i = 0; i < 22; i++) {
    float f = float(i), high = .03 + .55 * hash(vec2(f, 1.)), turn_ = time * (2.6 - high * 1.6) + f * 2.4, far = .16 + .14 * hash(vec2(f, 2.)) + high * .3;
    float mid = .32 + .13 * sin(high * 2.7 + time * .5);
    vec2 at = vec2(mid + cos(turn_) * far, ground + high + sin(turn_) * .05), s = (p - at) * turn(turn_ * 2. + f);
    float size = .01 + .017 * hash(vec2(f, 3.));
    if (sin(turn_) > .2 && abs(cos(turn_) * far) < .1) continue;
    c = mix(c, vec3(.07, .05, .035), smoothstep(.004, 0., box(s, vec2(size * 1.9, size * .7), .0)));
  }
  return c;
}
`,
  },
});
