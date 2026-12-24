import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Hammered metal',
  summary: 'Shiny metal covered in small dents',
  meaning:
    'Metal shaped by hand with a hammer keeps a shallow dent from every blow. Each dent is a small smooth bowl with its own highlight, so the whole surface glitters in patches.',
  ask: 'Give the metal a hammered finish: overlapping shallow round dents of slightly different sizes, each smooth and shiny with its own highlight. Do not add scratches or a random bumpy noise.',
  right: ['Every dent catches its own highlight', 'Dents touch each other, with soft ridges between'],
  wrong: ['Random grainy bumps', 'Dents in tidy rows, like a golf ball', 'One big smooth reflection'],
  searches:
    'hand beaten copper pot bowl dented dimples dimpled forged blacksmith armor brass cauldron handmade facets moscow mule mug',
  confusedWith: [
    'normal-map',
    'metallic',
    'displacement',
    'diamond-plate',
    'brushed-metal',
    'galvanized-spangle',
    'cast-iron',
    'obsidian',
  ],
  order: 142,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.34, .2, .36);
float shape(vec3 p) {
  vec3 q = p - vec3(0., .72, 0.);
  float pot = length(q * vec3(1., 1.12, 1.)) - .84;
  pot = max(pot, q.y - .52);
  pot = max(pot, -(length(q * vec3(1., 1.12, 1.)) - .78));
  float lip = ring(q - vec3(0., .52, 0.), .63, .055);
  vec3 h = vec3(abs(q.x) - .86, q.y - .26, q.z);
  float handle = length(vec2(length(h.xy) - .17, h.z)) - .045;
  return min(min(pot, lip), handle) * .85;
}
Material material(vec3 p, inout vec3 n) {
  vec3 g = p * 6.4, cell = floor(g), toward = vec3(0.);
  float nearest = 9.;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 c = cell + vec3(x, y, z);
    vec3 way = c + .15 + .7 * vec3(hash(c), hash(c + 31.7), hash(c + 73.1)) - g;
    float d = dot(way, way);
    if (d < nearest) { nearest = d; toward = way; }
  }
  float body = step(length((p - vec3(0., .72, 0.)) * vec3(1., 1.12, 1.)), .86) * step(p.y, 1.17);
  toward -= n * dot(n, toward);
  n = normalize(n + on * body * toward * 1.05);
  return Material(vec3(.95, .68, .3), 1., .16, vec3(0.), 0., 1.);
}
`),
  },
});
