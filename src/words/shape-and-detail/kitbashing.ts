import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Kitbashing',
  summary: 'Built from many ready-made parts',
  meaning:
    'A detailed object is made by sticking lots of existing small parts onto a simple shape: pipes, vents, panels, wheels. Classic for spaceships and machines.',
  ask: 'Kitbash it: cover the simple base shape with existing small parts such as vents, pipes and panels, in clusters, leaving some calm areas empty.',
  right: ['Dense clusters next to calm areas', 'Parts at three or more sizes'],
  wrong: ['Detail spread evenly everywhere', 'Parts floating off the surface'],
  searches:
    'spaceship sci fi greeble greebles machine detail star wars parts panels pipes mech robot modular reuse assets',
  confusedWith: ['set-dressing', 'displacement', 'greebles', 'modular-pieces'],
  order: 60,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 pose(vec3 p) { p.yz *= turn(-.42); p.xz *= turn(.62); return p; }
float hull(vec3 q) {
  float body = box(q, vec3(1.45, .2, .5 - .16 * smoothstep(-.2, 1.5, q.x)), .03);
  body = min(body, box(q - vec3(-.62, .26, 0.), vec3(.5, .16, .27), .03));
  vec3 s = vec3(q.xy, abs(q.z));
  return min(body, max(length(vec2(s.y + .02, s.z - .55)) - .19, abs(s.x + 1.02) - .42));
}
float parts(vec3 q) {
  vec3 s = vec3(q.x, q.y, abs(q.z));
  float d = 1e3;
  // Two sizes of random boxes on the top and the sides, only where a cluster is
  for (int k = 0; k < 2; k++) {
    float size = k == 0 ? .3 : .13;
    vec2 cell = floor(vec2(q.x, q.z) / size), f = (fract(vec2(q.x, q.z) / size) - .5) * size;
    float r = hash(cell + float(k) * 17.), crowd = step(.5, noise(cell * size * 2.3 + 3.));
    float top = q.x > -1.12 && q.x < -.12 && abs(q.z) < .27 ? .42 : .2;
    if (r * crowd > .25 && abs(q.z) < .42 - .14 * smoothstep(-.2, 1.5, q.x)) d = min(d, box(vec3(f.x, q.y - top, f.y), vec3(size * .36, .03 + .075 * r, size * (.2 + .22 * fract(r * 9.))), .006));
    cell = floor(vec2(q.x, q.y) / size + .5);
    f = (fract(vec2(q.x, q.y) / size + .5) - .5) * size;
    r = hash(cell + float(k) * 29. + 5.);
    if (r > .62 && abs(q.y) < .15 && q.x > -.5) d = min(d, box(vec3(f.x, f.y, s.z - (.49 - .16 * smoothstep(-.2, 1.5, q.x))), vec3(size * .4, size * (.12 + .25 * fract(r * 7.)), .035 + .02 * r), .005));
  }
  // Pipes, a turret, a dish, and engine bells
  d = min(d, capsule(s, vec3(-.1, .235, .1), vec3(1.05, .235, .06), .024));
  d = min(d, capsule(s, vec3(-.1, .235, .17), vec3(.7, .235, .13), .017));
  d = min(d, cylinder(q - vec3(.42, .25, 0.), .15, .06) - .01);
  d = min(d, min(capsule(s, vec3(.42, .33, .05), vec3(.82, .36, .05), .021), length(q - vec3(.4, .32, 0.)) - .1));
  vec3 dish = q - vec3(-.85, .68, 0.);
  dish.xy *= turn(.7);
  d = min(d, max(abs(length(dish - vec3(0., .2, 0.)) - .24) - .012, dish.y - .1));
  d = min(d, capsule(q, vec3(-.85, .4, 0.), vec3(-.85, .62, 0.), .02));
  return min(d, max(abs(length(vec2(s.y + .02, s.z - .55)) - .21) - .02, abs(fract(s.x * 5.) - .5) * .2 - .028 + step(.45, abs(s.x + 1.02))));
}
float map(vec3 p) { vec3 q = pose(p); float d = hull(q); return on > .5 && d < .35 ? min(d, parts(q) * .8) : d; }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 0., 6.), way = ray(p, from, vec3(0., .03, 0.), 4.4), light = normalize(vec3(-.5, .75, .55));
  vec3 c = mix(vec3(.012, .014, .035), vec3(.05, .03, .09), fbm(p * 1.6 + 3.)) + vec3(1.) * step(.9975, hash(floor(p * 90.)));
  float t = march(from, way, 9.);
  if (t < 0.) return c;
  vec3 at = from + way * t, n = normalAt(at);
  vec3 q = pose(at);
  vec3 color = vec3(.5, .5, .48) * (hull(q) > .004 ? .8 : 1.);
  if (hull(q) < .004 && abs(q.z) < .06 && q.x > -.1 && q.y > .19) color = vec3(.6, .1, .05);
  return shine(n, way, light, color, .1, .5) * shadow(at + n * .008, light, .08) + color * vec3(.16, .2, .3) * (.7 + .3 * n.y) * occlusion(at, n);
}
`,
  },
});
