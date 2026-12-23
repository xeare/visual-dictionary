import { defineWord } from '../../dictionary/word';
import { inRoom } from '../../pictures/room';

export default defineWord({
  name: 'Color bleeding',
  summary: 'Walls tint what is near them',
  meaning:
    'Light picks up the color of what it bounces off. A white box next to a red wall turns slightly red on that side.',
  ask: 'Add color bleeding: let bounced light carry the color of the surface it came from, tinting nearby surfaces, strongest right next to it.',
  right: ['White things turn reddish next to red', 'The tint fades with distance'],
  wrong: ['White surfaces staying pure gray next to strong colors', 'The whole picture tinted one color'],
  searches:
    'red wall green wall tinted reflected color bounce light cornell box white box colored light spill',
  confusedWith: ['global-illumination', 'color-temperature'],
  order: 100,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: inRoom(/* glsl */ `
#define bounces 3
vec3 wall(vec3 p, vec3 n) {
  return p.x < -1.599 ? vec3(.8, .03, .02) : p.x > 1.599 ? vec3(.03, .5, .06) : vec3(.74);
}
vec3 lamp(vec3 p, vec3 n, vec2 r) {
  vec3 to = vec3((r.x - .5) * 1.1, 2.19, -.6 + (r.y - .5) * 1.1) - p;
  float far = length(to);
  to /= far;
  vec3 c = vec3(1., .95, .85) * 2.5 * max(dot(n, to), 0.) * max(to.y, 0.) / (far * far) * clear(p, to, far - .02);
  if (p.y > 2.19 && max(abs(p.x), abs(p.z + .6)) < .55) c = vec3(3.);
  return c;
}
`).replace(
      'carried *= wall(at, face);',
      // Without: bounces keep their brightness but lose their color.
      'vec3 own = wall(at, face); carried *= j == 0 ? own : mix(vec3(.6), own * vec3(1.2, 1.3, 1.2), on);',
    ),
  },
});
