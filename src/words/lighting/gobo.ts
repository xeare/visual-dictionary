import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Gobo',
  summary: 'Window or leaf shadows on walls',
  meaning:
    'A cut-out in front of a light throws a shaped shadow into the scene: window blinds, leaves, bars. The thing itself is usually out of view.',
  ask: 'Add a gobo to the light: project a soft-edged pattern of window blinds or leaves across the wall and everything in front of it.',
  right: ['The pattern bends over objects in its path', 'Slightly soft edges'],
  wrong: ['A pattern painted flat on the wall', 'Pattern visible in areas the light does not reach'],
  searches:
    'blinds window shadow leaves shadow film noir detective pattern light cookie prison bars palm mood venetian',
  confusedWith: ['spot-light', 'hard-shadows', 'light-profile', 'dappled-canopy', 'pools-of-light'],
  order: 180,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float plant(vec3 p) {
  float r = length(p.xz);
  float pot = max(abs(p.y - .3) - .3, r - .2 - p.y * .18);
  float d = pot;
  for (int i = 0; i < 6; i++) {
    float f = float(i), a = f * 2.4;
    vec3 tip = vec3(cos(a) * (.28 + .1 * mod(f, 2.)), 1.3 + .18 * mod(f, 3.), sin(a) * .26);
    d = min(d, capsule(p, vec3(0., .55, 0.), tip * vec3(.7, .8, .7), .014));
    vec3 q = p - tip * vec3(.85, .95, .85);
    q.xz *= turn(a);
    q.xy *= turn(-.6);
    d = min(d, (length(q * vec3(1., 2.1, 9.)) - .3) * .14);
  }
  return d;
}
float map(vec3 p) { return min(min(p.y, p.z + 1.), plant(p - vec3(.72, 0., 0.))); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.35, 5.4), way = ray(p, from, vec3(0., 1.08, 0.), 3.4), light = normalize(vec3(-.85, .42, .8));
  float t = march(from, way, 20.);
  vec3 at = from + way * t, n = normalAt(at);
  vec3 q = at - vec3(.72, 0., 0.);
  vec3 color = at.y < .01 ? vec3(.24, .13, .08) : at.z < -.98 ? vec3(.62, .42, .28) : q.y < .62 && length(q.xz) < .36 ? vec3(.62, .22, .12) : vec3(.08, .3, .1);
  // Where this point sits on the window it is lit through
  vec3 u = normalize(cross(light, vec3(0., 1., 0.))), v = cross(u, light);
  vec2 w = vec2(dot(at, u), dot(at, v));
  float slats = smoothstep(.3, .42, abs(fract(w.y * 5.2) - .5) * 2. * 1.), frame_ = smoothstep(.03, .05, abs(w.x + .1)) * smoothstep(1.02, .98, abs(w.x + .1));
  float pattern = mix(1., slats * frame_, on);
  vec3 c = color * vec3(.1, .1, .16) * occlusion(at, n);
  return c + color * vec3(1.75, 1.25, .7) * max(dot(n, light), 0.) * shadow(at + n * .01, light, .05) * pattern;
}
`,
  },
});
