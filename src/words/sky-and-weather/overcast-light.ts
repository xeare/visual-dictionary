import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Overcast light',
  summary: 'Gray sky, almost no shadows',
  meaning:
    'Clouds cover the whole sky, so light comes evenly from everywhere above. Shadows almost vanish, colors are calm, and only the ground right under things is dark.',
  ask: 'Use overcast light: replace the sun with soft, even light from a pale gray sky, no hard shadows, only faint darkening where objects touch the ground, and slightly muted colors.',
  right: ['No clear shadow edges anywhere', 'Soft dark spots where things touch the ground'],
  wrong: [
    'A gray sky but sharp sun shadows',
    'So flat that objects seem to float',
    'Dark and gloomy instead of soft and bright',
  ],
  searches:
    'cloudy day gray sky flat light no shadows gloomy dull weather soft light no sun muted calm rainy day winter light',
  confusedWith: ['soft-shadows', 'hemisphere-lighting', 'high-key-lighting', 'volumetric-clouds'],
  order: 42,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float map(vec3 p) {
  float d = p.y;
  // A barn, a silo, a round tree and hay bales
  vec3 q = p - vec3(-.75, 0., -.4);
  q.xz *= turn(.5);
  float barn = box(q - vec3(0., .5, 0.), vec3(.72, .5, .55), .01);
  barn = min(barn, max(max(dot(vec2(abs(q.x), q.y - 1.0), normalize(vec2(.55, .85))) - .38, abs(q.z) - .62), .98 - q.y));
  d = min(d, barn);
  vec3 s = p - vec3(-1.95, 0., -.9);
  d = min(d, min(cylinder(s - vec3(0., .85, 0.), .3, .85), length(s - vec3(0., 1.7, 0.)) - .3));
  vec3 t = p - vec3(1.35, 0., -.7);
  d = min(d, min(cylinder(t - vec3(0., .4, 0.), .08, .4), blend(length(t - vec3(0., 1.25, 0.)) - .56, length(t - vec3(.32, .98, .15)) - .36, .15)));
  for (int i = 0; i < 2; i++) {
    vec3 b = p - vec3(.55 + float(i) * .78, .25, .62 - float(i) * .25);
    b.xz *= turn(.5 + float(i) * .9);
    d = min(d, cylinder(b.xzy, .24, .2) - .01);
  }
  return d;
}
vec3 picture(vec2 p) {
  vec3 from = vec3(.3, 1.5, 6.2), way = ray(p, from, vec3(-.05, .72, 0.), 2.7), sun = normalize(vec3(-.75, .72, .55));
  vec3 sky = on > .5 ? mix(vec3(.66, .69, .71), vec3(.5, .54, .58), smoothstep(0., .5, way.y)) * (.92 + .16 * fbm(way.xy * vec2(3., 9.) + 3.)) : day(way);
  float t = march(from, way, 40.);
  if (t < 0.) return sky;
  vec3 at = from + way * t, n = normalAt(at), c = vec3(.3, .44, .11) * (.8 + .35 * noise(at.xz * 9.));
  if (at.y > .03) {
    vec3 q = at - vec3(-.75, 0., -.4);
    q.xz *= turn(.5);
    if (at.x > .12 && at.z > .3 && at.y < .52) c = vec3(.75, .52, .16) * (.75 + .4 * noise(at * vec3(30., 30., 30.)));
    else if (at.x > .7) c = at.y < .75 ? vec3(.25, .15, .08) : vec3(.12, .34, .09) * (.7 + .6 * noise(at * 9.));
    else if (at.x < -1.6 && at.z < -.55) c = vec3(.62, .66, .7);
    else {
      c = vec3(.62, .07, .05) * (.85 + .2 * step(.12, fract((abs(n.x) > .5 ? q.z : q.x) * 7.)));
      if (q.y > .99 && n.y > .3) c = vec3(.25, .27, .3);
      vec2 door = vec2(abs(q.x), q.y);
      if (q.z > .5 && door.x < .26 && door.y < .56) c = min(.26 - door.x, .56 - door.y) < .035 || abs(door.x * 2.15 - door.y) < .04 ? vec3(.85) : vec3(.42, .04, .03);
    }
  }
  float open = occlusion(at, n);
  vec3 light;
  if (on > .5) light = vec3(.72, .75, .78) * (.52 + .48 * n.y) * mix(.3, 1., open) * 1.25;
  else light = vec3(1.5, 1.38, 1.12) * max(dot(n, sun), 0.) * shadow(at + n * .01, sun, .025) + vec3(.2, .27, .38) * (.6 + .4 * n.y) * mix(.4, 1., open);
  c = c * light;
  if (on > .5) c = mix(vec3(luma(c)), c, .82);
  return mix(c, sky, smoothstep(9., 38., t));
}
`,
  },
});
