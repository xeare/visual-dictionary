import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Brushed metal',
  summary: 'Fine parallel scratches across metal',
  meaning:
    'Metal rubbed in one direction until it is covered in fine, straight, parallel scratches. The scratches blur reflections into soft bands, so it looks satin instead of mirror-like. Common on kitchen appliances, watches and elevators.',
  ask: 'Give it a brushed metal finish: very fine straight scratches all running one way, soft satin reflections blurred across the scratches, no sharp mirror image. Do not add random scratches or dents.',
  right: ['Hair-thin lines all running the same way', 'Reflections smear into soft bands'],
  wrong: [
    'A sharp mirror reflection (that is polished metal)',
    'Scratches in every direction (those are surface imperfections)',
    'Streaks of light with no visible lines (that is only anisotropy)',
  ],
  searches:
    'stainless steel appliance fridge toaster elevator satin finish lines scratched aluminum laptop watch kitchen not shiny hairline',
  confusedWith: ['anisotropy', 'roughness', 'metallic', 'hammered-metal', 'surface-imperfections'],
  order: 61,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.62, .33, .27);
vec3 local(vec3 p) { p.y -= .74; p.xz *= turn(-.42); return p; }
float lever(vec3 q) { return box(q - vec3(1.1, .12, 0.), vec3(.1, .045, .13), .03); }
float shape(vec3 p) {
  vec3 q = local(p);
  float d = box(q, vec3(1.02, .62, .52), .2);
  d = max(d, -box(vec3(q.x, q.y - .62, abs(q.z) - .17), vec3(.72, .4, .075), .03));
  d = min(d, box(vec3(abs(q.x) - .72, q.y + .66, abs(q.z) - .3), vec3(.1, .08, .08), .03));
  return min(d, lever(q));
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  if (lever(q) < .004 || q.y < -.56) return Material(vec3(.02), 0., .35, vec3(0.), 0., 1.);
  float along = abs(n.x) > .8 ? q.z : q.x;
  float grain = noise(vec2(q.y * 210., along * 2.5)) + noise(vec2(q.y * 105. + 9., along * 1.6)) - 1.;
  n = normalize(n + on * vec3(0., .13 * grain, 0.));
  return Material(vec3(.74, .74, .73) * (1. + .5 * on * grain), 1., mix(.03, .36, on), vec3(0.), 0., 1.);
}
`),
  },
});
