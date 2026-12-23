import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Soft particles',
  summary: 'Smoke with no hard cut lines',
  meaning:
    'Smoke puffs are flat pictures, so they show a sharp line where they cut into the ground or a wall. Soft particles fade out just before touching anything.',
  ask: 'Use soft particles: fade each puff out as it gets close to the surface behind it, so there is no hard line where it meets the ground or walls.',
  right: ['Smoke melts into the floor and walls', 'No straight edges anywhere in it'],
  wrong: ['Sharp straight lines across the smoke', 'Smoke that is too faint everywhere'],
  searches: 'smoke cut line hard edge fog clipping ground intersection dust mist seam depth fade puff plane',
  confusedWith: ['particles', 'smoke-and-fire', 'height-fog', 'clipping'],
  order: 70,
  picture: {
    kind: 'painted',
    still: 1.2,
    glsl: /* glsl */ `
float map(vec3 p) {
  vec3 q = p - vec3(-.55, .5, -.1);
  q.xz *= turn(.5);
  float d = min(p.y, box(q, vec3(.5), .02));
  q = p - vec3(.85, .32, -.35);
  q.xz *= turn(-.35);
  d = min(d, box(q, vec3(.32), .02));
  return min(d, cylinder(p - vec3(.45, .36, .75), .24, .36) - .02);
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.55, 4.8), way = ray(p, from, vec3(0., .5, 0.), 2.7), light = normalize(vec3(-.5, .8, .5)), ahead = normalize(vec3(0., .5, 0.) - from);
  float t = march(from, way, 18.);
  vec3 c = vec3(.1, .2, .24);
  if (t > 0.) {
    vec3 at = from + way * t, n = normalAt(at);
    vec3 color = at.y < .012 ? vec3(.07, .16, .2) : at.x > .1 && at.z > .4 ? vec3(.62, .12, .06) : vec3(.5, .3, .13) * (at.y > .012 ? .82 + .25 * step(.06, abs(fract(at.y * 4.) - .5)) : 1.);
    c = color * (1.05 * max(dot(n, light), 0.) * shadow(at + n * .01, light, .1) + .34 * occlusion(at, n));
    c = mix(c, vec3(.1, .2, .24), smoothstep(5.5, 13., t));
  }
  float deep = t < 0. ? 30. : t * dot(way, ahead);
  // Flat puffs facing the camera, far to near
  for (int i = 0; i < 11; i++) {
    float f = float(i), z = -1.1 + 2.5 * f / 10.;
    vec3 at = vec3(-1.45 + 2.9 * fract(f * .618 + .2) + .1 * sin(time * .4 + f), .26 + .22 * hash(vec2(f, 2.)), z);
    float here = dot(at - from, ahead), far = here / dot(way, ahead);
    vec3 q = from + way * far - at;
    float size = .72 + .22 * hash(vec2(f, 3.)), r = length(q) / size;
    if (r > 1. || here > deep) continue;
    float puff = smoothstep(1., .45, r + .42 * (fbm(vec3(q.xy * 2.6 + f * 7., time * .22 + f)) - .4));
    float soft = mix(1., smoothstep(0., .85, deep - here), on);
    vec3 color = mix(vec3(.5, .56, .6), vec3(.92, .93, .92), smoothstep(-.6, .7, q.y / size - q.x / size * .4));
    c = mix(c, color, puff * soft * .93);
  }
  return c;
}
`,
  },
});
