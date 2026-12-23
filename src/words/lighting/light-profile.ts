import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Light profile',
  summary: 'The real pattern a lamp makes',
  meaning:
    'Real lamps throw uneven light: rings, wings and bright cores shaped by their glass and metal. A profile (IES file) records that pattern, so light on a wall looks convincing.',
  ask: "Use an IES light profile for the wall lamps: give each one a real fixture's uneven pattern with a bright core, scalloped edges and soft wings.",
  right: ['Scalloped shapes on the wall', 'A bright core with fainter wings'],
  wrong: ['A plain, perfectly even cone', 'The same pattern on lamps that should differ'],
  searches:
    'ies wall light scallop lamp pattern photometric downlight architecture hotel hallway realistic lamp shape',
  confusedWith: ['spot-light', 'gobo'],
  order: 170,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  vec3 c = vec3(.035, .03, .032);
  vec3 wall = vec3(.62, .5, .4) * (.92 + .1 * fbm(p * 12.));
  for (int i = -1; i <= 1; i++) {
    vec2 q = p - vec2(float(i) * .88, .74);
    float far = length(q), a = abs(atan(q.x, -q.y));
    float cone_ = smoothstep(.62, .5, a) * 1.05 / (1. + far * far * 1.6) * smoothstep(0., .1, far);
    float core = exp(-a * a * 26.) * 1.9, wings = .85 * exp(-pow((a - .5) * 9., 2.)) + .4 * exp(-pow((a - .86) * 12., 2.));
    float rings = .82 + .28 * cos(far * 17. - a * 3.) * exp(-far * .9);
    float real = (core + wings + .16 * smoothstep(1.2, .3, a)) * rings / (.5 + far * far * 1.7) * smoothstep(0., .12, far) * .62;
    c += wall * vec3(1.5, 1.12, .7) * mix(cone_, real, on) * step(q.y, 0.);
    float body = box(q - vec2(0., .05), vec2(.1, .07), .02);
    if (body < 0.) c = vec3(.1, .1, .11) * (1. + 1.5 * smoothstep(-.02, .08, q.y));
    if (box(q + vec2(0., .022), vec2(.08, .012), .005) < 0.) c = vec3(3., 2.4, 1.6);
  }
  float ground = p.y + .8;
  if (ground < 0.) c = c * .45 + vec3(.03, .02, .015);
  if (abs(ground) < .02) c *= .4;
  return c;
}
`,
  },
});
