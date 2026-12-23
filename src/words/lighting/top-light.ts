import { defineWord } from '../../dictionary/word';
import { bust } from '../../pictures/shapes';

export default defineWord({
  name: 'Top light',
  summary: 'Lit from straight above',
  meaning:
    'The lamp hangs right over the subject. The top of the head and the shoulders are bright, the eye sockets go dark, and the shadow gathers close around the base.',
  ask: 'Use a top light: one lamp straight above the subject, pointing down, so the eyes fall into shadow. Do not add a front light that fills the face.',
  right: ['Bright head and shoulders', 'Eyes and neck hidden in shadow'],
  wrong: ['The lamp drifts to the front and lights the eyes', 'Shadows stretching far to one side'],
  searches:
    'overhead light from above interrogation room dark eyes hidden godfather toplight toplighting ceiling lamp prison boss table',
  confusedWith: ['underlighting', 'spot-light', 'split-lighting'],
  order: 204,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
${bust}
float lampShade(vec3 p) { vec3 q = p - vec3(0., 2.42, 0.); return max(abs(cone(q, .62, .5)) - .012, -q.y); }
float map(vec3 p) {
  float d = min(bust(p), box(p - vec3(0., -.12, 0.), vec3(2.6, .12, 1.4), .03));
  return min(min(d, lampShade(p) * .8), capsule(p, vec3(0., 2.85, 0.), vec3(0., 5., 0.), .02));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.75, 7.), way = ray(p, from, vec3(0., 1.33, 0.), 4.9);
  float t = march(from, way, 14.);
  vec3 back = mix(vec3(.035, .1, .1), vec3(.012, .035, .04), smoothstep(.1, 1.3, length(p)));
  vec3 bulb = vec3(0., 2.42, .02);
  float glow = smoothstep(.13, .11, length(cross(way, bulb - from)));
  if (t < 0.) return back;
  vec3 at = from + way * t, n = normalAt(at), color = vec3(.7, .67, .6);
  if (at.y < .01 && bust(at) > .01) color = vec3(.12, .3, .27);
  if (at.y > 2.) color = vec3(.09, .22, .2);
  vec3 to = mix(vec3(.3, 2.4, 9.), vec3(0., 3.3, .1), on) - at, light = normalize(to);
  float seen = at.y > 2.35 ? 1. - on : shadow(at + n * .012, light, .05);
  float strength = mix(.95, 9. / (1.5 + dot(to, to)), on);
  // The shade is a prop: the lamp in it only counts while it is the main light.
  if (at.y < 2.3 && on > .5) seen = 1.;
  if (at.y < 2.3 && on > .5) {
    float far = .03;
    for (int i = zero; i < 46; i++) {
      float d = min(bust(at + n * .012 + light * far), 9.);
      seen = min(seen, .5 + .5 * d / (.05 * far));
      far += clamp(d, .02, .2);
      if (seen < 0. || far > 2.2) break;
    }
    seen = smoothstep(0., 1., seen) * smoothstep(1.9, 1.1, length(at.xz));
  }
  vec3 c = shine(n, way, light, color, 0., .6) * vec3(1., .95, .8) * seen * strength + color * vec3(.03, .045, .05) * occlusion(at, n);
  if (at.y > 2.3) c = color * (.25 + .3 * n.z) + on * vec3(.3, .28, .2) * smoothstep(2.6, 2.42, at.y);
  return c;
}
`,
  },
});
