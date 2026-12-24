import { defineWord } from '../../dictionary/word';
import { closeUp } from '../../pictures/close-up';

export default defineWord({
  name: 'Honeycomb',
  summary: 'Wax cells with six sides',
  meaning:
    'The wax sheet bees build: thin walls forming a grid of six-sided cells that share every wall. Some cells are full of glossy golden honey, some are empty and dark, some are sealed with pale wax.',
  ask: 'Make it honeycomb: a tight grid of six-sided wax cells with thin shared walls and real depth, some filled with glossy amber honey, some empty, some capped. Do not draw perfect flat hexagons.',
  right: ['Six-sided cells sharing thin walls', 'Some full of shiny honey, some dark'],
  wrong: ['Flat hexagon tiles (that is a hex grid)', 'Round, uneven holes (that is foam rubber)'],
  searches: 'bee hive honey hexagon wax cells beehive nest golden yellow hexagonal insect sticky apiary',
  confusedWith: ['hex-grid', 'voronoi-cells', 'basalt-columns', 'foam-rubber', 'perforated-metal'],
  order: 197,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: closeUp(/* glsl */ `
const float size = .3;
// Distance to the wall, then which cell.
vec3 cell(vec2 p) {
  p = (p + .022 * vec2(noise(p * 5.), noise(p * 5. + 30.))) * turn(.12) / size;
  const vec2 s = vec2(1., 1.732);
  vec2 a = floor(p / s) + .5, b = floor((p - .5 * s) / s) + 1.;
  vec2 qa = p - a * s, qb = p - b * s;
  vec2 q = abs(dot(qa, qa) < dot(qb, qb) ? qa : qb), id = dot(qa, qa) < dot(qb, qb) ? a : b;
  return vec3((.5 - max(q.x, q.x * .5 + q.y * .866)) * size, id);
}
float kind(vec2 id) { return hash(id * 3.7 + 1.); }
float height(vec2 p) {
  if (on < .5) return .006 * noise(p * 9.) + .003 * noise(p * 40.);
  vec3 c = cell(p);
  float wall = smoothstep(.03, .016, c.x + .006 * (noise(p * 24.) - .5)), k = kind(c.yz);
  float floor_ = k < .5 ? .07 - .02 * smoothstep(.02, .1, c.x) : k < .68 ? .1 + .02 * smoothstep(.02, .13, c.x) + .006 * noise(p * 30.) : .0;
  return mix(floor_, .135, wall);
}
Look look(vec2 p, float h, inout vec3 n) {
  vec3 wax = vec3(.8, .47, .12) * (.85 + .3 * noise(p * 14.));
  if (on < .5) return Look(wax, 0., .6);
  vec3 c = cell(p);
  float k = kind(c.yz), wall = smoothstep(.032, .02, c.x);
  if (wall > .5) return Look(wax * 1.1, 0., .55);
  if (k < .5) return Look(mix(vec3(.75, .24, .008), vec3(.95, .42, .02), smoothstep(-.12, .1, dot(p, vec2(.6, -.7)) - .1 + .2 * k)), 0., .04);
  if (k < .68) return Look(vec3(.86, .66, .34), 0., .65);
  return Look(vec3(.13, .05, .012), 0., .7);
}
`),
  },
});
