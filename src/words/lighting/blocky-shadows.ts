import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Blocky shadows',
  summary: 'Shadow edges like stair steps',
  meaning:
    'A shadow error: the edge of a shadow is made of big squares, like a low-resolution image, because the shadow is stored with too few pixels for how close you are.',
  ask: 'Fix the blocky shadows (the picture shows the flaw): give nearby shadows more resolution, for example with cascaded shadow maps. Do not hide the steps by only blurring them.',
  right: ['Square steps along the shadow edge: this is the flaw', 'The object itself stays smooth'],
  wrong: [
    'The object has jagged edges too (that needs anti-aliasing)',
    'A clean, sharp edge (that is a hard shadow)',
  ],
  searches:
    'pixelated shadow jagged low resolution shadow stairs staircase minecraft shadow blocks chunky ugly aliasing shadow map quality',
  confusedWith: ['hard-shadows', 'anti-aliasing', 'pixel-art', 'shadow-acne'],
  order: 82,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float things(vec3 p) {
  vec3 q = p - vec3(-.35, 0., -.5);
  float d = length((q - vec3(0., .5, 0.)) * vec3(1.15, .85, 1.)) - .52;
  d = blend(d, length((q - vec3(0., 1.18, .06)) * vec3(.95, 1.08, 1.)) - .36, .1);
  vec3 s = vec3(abs(q.x), q.yz);
  d = min(d, cone(vec3((s - vec3(.23, 1.38, .04)).xy * turn(-.3), q.z - .04), .15, .34) * .8);
  d = min(d, length((s - vec3(.2, .1, .45)) * vec3(1., 1.2, .7)) - .13);
  d = min(d, capsule(q, vec3(.35, .12, -.1), vec3(.85, .16, -.05), .085));
  return min(d, capsule(q, vec3(.85, .16, -.05), vec3(1.02, .62, -.05), .08));
}
float map(vec3 p) { return min(things(p), p.y); }

vec3 light, across, up_;
void aim(vec3 l) { light = normalize(l); across = normalize(cross(light, vec3(0., 1., 0.))); up_ = cross(across, light); }
// 0 when something lies between p and the light, ignoring everything closer than from_.
float open_(vec3 p, float from_) {
  float t = from_;
  for (int i = zero; i < 70; i++) {
    float d = things(p + light * t);
    if (d < .002) return 0.;
    t += max(d * .9, .006);
    if (t > 9.) break;
  }
  return 1.;
}

vec3 picture(vec2 p) {
  aim(vec3(-.5, .62, -.62));
  vec3 from = vec3(.1, 2.9, 5.4), way = ray(p, from, vec3(.12, .5, .1), 3.9);
  float t = march(from, way, 60.);
  vec3 at = from + way * t, n = normalAt(at), color = vec3(.95, .52, .35);
  vec3 q = at - vec3(-.35, 0., -.5);
  if (at.y < things(at)) {
    // Snap to the middle of a shadow-map square, then follow the light back to the ground.
    const float size = .15;
    vec2 cell = (floor(vec2(dot(at, across), dot(at, up_)) / size) + .5) * size;
    vec3 snapped = across * cell.x + up_ * cell.y;
    snapped -= light * snapped.y / light.y;
    float seen = open_(mix(at, snapped, on), .02);
    return color * mix(vec3(.3, .28, .42), vec3(1.), seen);
  }
  color = vec3(.2, .22, .32);
  if (q.y < .25 && q.z > .3 || length((q - vec3(0., .5, .35)) * vec3(1.2, .8, 1.)) < .3) color = vec3(.92, .9, .86);
  vec3 s = vec3(abs(q.x), q.yz);
  if (length((s - vec3(.15, 1.22, .38)) * vec3(1., .75, 1.)) < .075) color = vec3(.75, .9, .2);
  if (length((s - vec3(.15, 1.22, .4)) * vec3(2.2, .8, 1.)) < .055) color = vec3(.02);
  if (length(q - vec3(0., 1.1, .43)) < .05) color = vec3(.95, .4, .45);
  return color * (.42 + .22 * n.y + .1 * n.z + .55 * max(dot(n, light), 0.) * open_(at + n * .02, .03));
}
`,
  },
});
