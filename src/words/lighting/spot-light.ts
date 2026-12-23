import { defineWord } from '../../dictionary/word';
import { pawn } from '../../pictures/shapes';

export default defineWord({
  name: 'Spot light',
  summary: 'A cone of light, one spot',
  meaning:
    'Light from one spot aimed in one direction inside a cone, like a stage light, flashlight or street lamp. It makes a bright pool with darkness around it.',
  ask: 'Add a spot light: aim a cone of light at the subject with a soft edge, and leave everything outside the cone dark.',
  right: ['A bright pool with a soft edge', 'One clear shadow behind the subject'],
  wrong: ['Light spilling in every direction (that is a point light)', 'A razor-sharp circle'],
  searches:
    'stage light flashlight torch beam cone theater street lamp headlight focus spotlight pool of light',
  confusedWith: [
    'point-light',
    'gobo',
    'light-profile',
    'underlighting',
    'light-beam',
    'pools-of-light',
    'top-light',
  ],
  order: 150,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
${pawn}
float map(vec3 p) {
  float d = pawn(p);
  d = min(d, pawn(p - vec3(-1.7, 0., -.5)));
  d = min(d, pawn(p - vec3(1.7, 0., -.5)));
  return min(min(d, p.y), p.z + 2.2);
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.9, 6.4), way = ray(p, from, vec3(0., 1.02, 0.), 3.1), lamp = vec3(-1.5, 4.6, 2.2);
  vec3 aim = normalize(vec3(0., .35, 0.) - lamp);
  float t = march(from, way, 30.);
  vec3 at = from + way * t, n = normalAt(at), to = normalize(lamp - at);
  vec3 color = at.y < .01 ? vec3(.3, .1, .1) : at.z < -2.15 ? vec3(.26, .03, .05) * (.7 + .5 * abs(sin(at.x * 7.))) : vec3(.85, .8, .7);
  float inside = smoothstep(.972, .982, dot(-to, aim));
  vec3 c = color * vec3(.05, .055, .09) * (.7 + .3 * n.y) * occlusion(at, n);
  c += on * color * vec3(2.1, 2., 1.75) * max(dot(n, to), 0.) * inside * shadow(at + n * .01, to, .04);
  // The beam, seen in the dust
  float beam = 0.;
  for (int i = zero; i < 24; i++) {
    vec3 q = from + way * (t * (float(i) + hash(p * 99.)) / 24.);
    beam += smoothstep(.972, .982, dot(normalize(q - lamp), aim)) / 24.;
  }
  return c + on * vec3(.55, .52, .45) * beam * .55;
}
`,
  },
});
